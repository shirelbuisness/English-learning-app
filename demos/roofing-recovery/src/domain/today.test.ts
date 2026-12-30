import { describe, expect, it } from 'vitest';
import { withSamplePipeline } from '../data/samplePipeline.ts';
import { analyzeImport, commitImport, READY_REASON } from './importer.ts';
import { approveDrafts, openTouch, submitForApproval, suppressRecord } from './records.ts';
import { pilotReport } from './report.ts';
import { contractorCalled, logReply, markSentToday, passToContractor, reportOutcome } from './shortcuts.ts';
import { approvalBatch } from './touchpoints.ts';
import { createContractor, createPilot, defaultPilotInput, setPilotStatus } from './setup.ts';
import { emptyState, must } from './state.ts';
import type { WorkbenchState } from './types.ts';
import { clock, fixture, importRows, rec, row, TODAY } from './testkit.ts';

const ATTEST = { text: 'Owner confirmed every homeowner on the list asked for an estimate.', recordedOn: TODAY };
function pilot(attest: boolean, channels: ('email' | 'sms')[] = ['email']) {
  let s = must(createContractor(emptyState(), { businessName: 'Ridge Roofing', primaryContact: 'Wade Collins', email: '', phone: '', timeZone: 'America/Chicago', notes: '' }, clock));
  const cid = s.contractors[0]!.id;
  s = must(createPilot(s, cid, { ...defaultPilotInput(TODAY), name: 'P', approvedChannels: channels, communicationPolicy: 'x', endDate: '2026-12-31', contractorAttestation: attest ? ATTEST : null }, clock));
  const pid = s.pilots[0]!.id;
  if (attest) s = must(setPilotStatus(s, pid, 'active', clock));
  return { s, pid, cid };
}
const CSV = (rows: string[]) => ['Quote #,First Name,Total,Days,Status,Email consent,Prior opt out,Exclude', ...rows].join('\n');

describe('import: clean quotes start Ready only when it is safe', () => {
  it('privacy-safe + attestation: clean rows are Ready; questionable rows still need a check', () => {
    const { s, pid } = pilot(true);
    const text = CSV([
      'Q-1,Ann,9000,20,open,,no,no', // clean → Ready
      'Q-2,Bo,9000,20,,,no,no', // blank status → check
      ',Cy,9000,20,open,,no,no', // no estimate ID → check
      'Q-4,Di,9000,20,open,no,no,no', // email refused, only email approved → check
      'Q-5,Ed,9000,20,open,,yes,no', // earlier opt-out → suppressed
      'Q-6,Flo,9000,20,open,,no,yes', // contractor exclusion → excluded
      'Q-7,Gus,9000,20,sold,,no,no', // sold → ineligible
    ]);
    const a = analyzeImport(s, pid, text, TODAY);
    expect(a.rows.map((r) => r.initialEligibility)).toEqual(['eligible', 'pending_review', 'pending_review', 'pending_review', 'suppressed', 'excluded', 'ineligible']);
    const n = must(commitImport(s, pid, text, 'x.csv', {}, clock));
    expect(n.records.map((r) => r.eligibility.status)).toEqual(['eligible', 'pending_review', 'pending_review', 'pending_review', 'suppressed', 'excluded', 'ineligible']);
    expect(rec(n, 'Ann').eligibility).toMatchObject({ reason: READY_REASON, source: 'import' });
    expect(n.events.some((e) => e.recordId === rec(n, 'Ann').id && e.type === 'eligibility_changed' && e.to === 'eligible')).toBe(true);
  });

  it('never Ready without the attestation, in per-contact mode, or when on the opt-out ledger', () => {
    const noAttest = pilot(false);
    expect(must(commitImport(noAttest.s, noAttest.pid, CSV(['Q-1,Ann,9000,20,open,,no,no']), 'x.csv', {}, clock)).records[0]!.eligibility.status).toBe('pending_review');
    const f = fixture(); // per-contact consent mode
    expect(importRows(f.s, f.pilotId, [row()]).records[0]!.eligibility.status).toBe('pending_review');
    const p = pilot(true);
    let n = must(commitImport(p.s, p.pid, CSV(['Q-1,Ann,9000,20,open,,no,no']), 'x.csv', {}, clock));
    n = must(suppressRecord(n, rec(n, 'Ann').id, { reason: 'Said stop', channel: 'email', date: TODAY, source: 'homeowner' }, clock));
    n = must(createPilot(n, p.cid, { ...defaultPilotInput(TODAY), name: 'P2', communicationPolicy: 'x', endDate: '2026-12-31', contractorAttestation: ATTEST }, clock));
    const p2 = n.pilots.at(-1)!.id;
    n = must(commitImport(n, p2, CSV(['Q-1,Ann,9000,20,open,,no,no']), 'y.csv', {}, clock));
    expect(rec(n, 'Ann', p2).eligibility.status).toBe('suppressed');
  });
});

const sample = () => withSamplePipeline(emptyState(), TODAY);
const byRef = (s: WorkbenchState, ref: string) => s.records.find((r) => r.estimateRef === ref)!;

describe('Today shortcuts keep every rule', () => {
  it('"I sent it today" needs the explicit confirmation and an approved message', () => {
    let s = sample();
    const mike = byRef(s, 'Q-2236');
    const t = openTouch(mike)!; // a draft, not yet approved
    expect(markSentToday(s, t.id, true, clock).ok).toBe(false);
    s = must(approveAll(s));
    expect(markSentToday(s, t.id, false, clock).ok).toBe(false);
    s = must(markSentToday(s, t.id, true, clock));
    expect(byRef(s, 'Q-2236').touches[0]).toMatchObject({ status: 'contacted', contactedOn: TODAY, outcome: 'no_response' });
  });

  it('pass to contractor is all-or-nothing: needs confirmation, and leaves no partial state on failure', () => {
    const s = sample();
    const sarah = byRef(s, 'Q-2231');
    const before = JSON.stringify(s);
    const refused = passToContractor(s, sarah.id, false, clock);
    expect(refused.ok).toBe(false);
    expect(JSON.stringify(s)).toBe(before);
    const n = must(passToContractor(s, sarah.id, true, clock));
    const h = byRef(n, 'Q-2231');
    expect(h.qualification?.request).toBe('callback');
    expect(h.handoff).toMatchObject({ notifiedOn: TODAY, acknowledgedOn: null });
    expect(h.handoff!.homeownerRequest).toMatch(/Adjuster finally approved/);
    expect(h.handoff!.nextAction).toBe('Call Sarah back today');
    expect(pilotReport(n, h.pilotId, TODAY).outcomes).toMatchObject({ qualified: 1, handoffs: 1, acknowledged: 0 });
  });

  it('pass to contractor is refused for restricted homeowners and non-specific replies', () => {
    const s = sample();
    const sarah = byRef(s, 'Q-2231');
    const stopped = must(suppressRecord(s, sarah.id, { reason: 'Asked to stop', channel: 'email', date: TODAY, source: 'homeowner' }, clock));
    expect(passToContractor(stopped, sarah.id, true, clock).ok).toBe(false);
    let r = must(approveAll(s));
    r = must(markSentToday(r, openTouch(byRef(r, 'Q-2236'))!.id, true, clock));
    r = must(logReply(r, byRef(r, 'Q-2236').id, 'other', 'Thanks', clock));
    expect(passToContractor(r, byRef(r, 'Q-2236').id, true, clock).ok).toBe(false);
  });

  it('contractor called → outcome; a signed job needs the contractor’s confirmation', () => {
    let s = must(passToContractor(sample(), byRef(sample(), 'Q-2231').id, true, clock));
    const id = byRef(s, 'Q-2231').id;
    expect(reportOutcome(s, id, 'signed', false, clock).ok).toBe(false);
    s = must(contractorCalled(s, id, clock));
    s = must(reportOutcome(s, id, 'appointment', false, clock));
    s = must(reportOutcome(s, id, 'signed', true, clock));
    expect(pilotReport(s, byRef(s, 'Q-2231').pilotId, TODAY).outcomes).toMatchObject({ acknowledged: 1, appointmentsReported: 1, jobsWonVerified: 1 });
  });

  it('logging an opt-out reply suppresses immediately', () => {
    let s = must(approveAll(sample()));
    const mike = byRef(s, 'Q-2236');
    s = must(markSentToday(s, openTouch(mike)!.id, true, clock));
    s = must(logReply(s, mike.id, 'opted_out', 'Please stop emailing me', clock));
    expect(byRef(s, 'Q-2236').eligibility.status).toBe('suppressed');
    expect(s.suppression.some((e) => e.active && e.estimateRef === 'Q-2236')).toBe(true);
  });
});

function approveAll(s: WorkbenchState) {
  const ids = approvalBatch(s, s.pilots[0]!.id).items.map((i) => i.touchId);
  const sub = submitForApproval(s, ids, clock);
  return sub.ok ? approveDrafts(sub.state, ids, clock) : sub;
}
