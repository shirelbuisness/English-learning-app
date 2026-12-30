import { findPilot } from './eligibility.ts';
import {
  acknowledgeHandoff,
  confirmContact,
  createHandoff,
  lastContacted,
  markHandoffNotified,
  pendingReply,
  qualifyReengagement,
  recordHandoffOutcome,
  recordResponse,
  replyTextOf,
} from './records.ts';
import { OUTCOME_LABELS, type Clock, type Outcome, type RequestKind, type Result, type WorkbenchState } from './types.ts';

/*
 * One-tap versions of common multi-step actions for the Today screen. Each one
 * chains existing domain commands (with all their validation) and returns only
 * the final state, so either every step applies or none does. Nothing here
 * relaxes a rule; the explicit confirmations are still required by the caller.
 */

type Fail = { ok: false; error: string };
const fail = (error: string): Fail => ({ ok: false, error });

function chain(state: WorkbenchState, steps: ((s: WorkbenchState) => Result)[], message: string): Result {
  let s = state;
  for (const step of steps) {
    const r = step(s);
    if (!r.ok) return r; // nothing is committed: the caller keeps the original state
    s = r.state;
  }
  return { ok: true, state: s, message };
}

export function contractorFirstName(state: WorkbenchState, pilotId: string): string {
  const pilot = findPilot(state, pilotId);
  const c = state.contractors.find((x) => x.id === pilot?.contractorId);
  return c?.primaryContact.trim().split(/\s+/)[0] || 'the contractor';
}

/** "Yes, I sent it today": records an approved message as actually sent today, no reply yet. */
export function markSentToday(state: WorkbenchState, touchId: string, confirmed: boolean, clock: Clock): Result {
  const touch = state.records.flatMap((r) => r.touches).find((t) => t.id === touchId);
  if (!touch) return fail('Message not found.');
  return confirmContact(state, touchId, { confirmed, contactedOn: clock.today, channel: touch.channel, outcome: 'no_response', notes: '' }, clock);
}

/** Log a homeowner's reply to the latest message (same channel), in their words. */
export function logReply(state: WorkbenchState, recordId: string, outcome: Exclude<Outcome, 'no_response'>, said: string, clock: Clock): Result {
  const r = state.records.find((x) => x.id === recordId);
  const last = r ? lastContacted(r) : undefined;
  if (!r || !last) return fail('No message has been sent to this homeowner yet.');
  return recordResponse(state, recordId, { outcome, date: clock.today, channel: last.channel, notes: said }, clock);
}

const REQUEST_FOR: Partial<Record<Outcome, RequestKind>> = {
  callback: 'callback',
  inspection: 'inspection',
  revised_estimate: 'revised_estimate',
  interested: 'discussion',
};
const NEXT_FOR: Partial<Record<Outcome, (name: string) => string>> = {
  callback: (n) => `Call ${n} back today`,
  inspection: (n) => `Call ${n} today to book the inspection`,
  revised_estimate: (n) => `Send ${n} a revised estimate, or call to confirm the changes`,
  interested: (n) => `Call ${n} today to talk next steps`,
};

/**
 * "Pass to Wade": record a qualified re-engagement, create the warm handoff and
 * mark the contractor as told, all at once. Requires the same explicit confirmation
 * as qualifying: the homeowner said the job is still open and wants a next step.
 */
export function passToContractor(state: WorkbenchState, recordId: string, confirmed: boolean, clock: Clock): Result {
  const r = state.records.find((x) => x.id === recordId);
  const reply = r ? pendingReply(r) : undefined;
  if (!r || !reply?.outcome) return fail('There is no reply to pass on for this homeowner.');
  const request = REQUEST_FOR[reply.outcome];
  if (!request) return fail('Only a reply asking for a call, inspection, new quote or more info can be passed on. Reclassify it first.');
  const said = replyTextOf(reply);
  const who = contractorFirstName(state, r.pilotId);
  return chain(
    state,
    [
      (s) => qualifyReengagement(s, recordId, { confirmed, request, notes: said }, clock),
      (s) =>
        createHandoff(
          s,
          recordId,
          {
            respondedOn: reply.repliedOn ?? reply.contactedOn ?? clock.today,
            homeownerRequest: `${OUTCOME_LABELS[reply.outcome!]}${said ? `: “${said}”` : ''}`,
            conversationNotes: '',
            nextAction: (NEXT_FOR[reply.outcome!] ?? ((n: string) => `Call ${n} back today`))(r.customerName.trim().split(/\s+/)[0] ?? r.customerName),
          },
          clock,
        ),
      (s) => markHandoffNotified(s, recordId, clock.today, clock),
    ],
    `Passed to ${who}. Copy the lead card and text it to ${who}.`,
  );
}

/** "Wade called them": record the contractor's acknowledgement today (marking them told first if needed). */
export function contractorCalled(state: WorkbenchState, recordId: string, clock: Clock): Result {
  const r = state.records.find((x) => x.id === recordId);
  if (!r?.handoff) return fail('No handoff for this homeowner.');
  const steps: ((s: WorkbenchState) => Result)[] = [];
  if (!r.handoff.notifiedOn) steps.push((s) => markHandoffNotified(s, recordId, clock.today, clock));
  steps.push((s) => acknowledgeHandoff(s, recordId, clock.today, '', clock));
  return chain(state, steps, `Recorded: ${contractorFirstName(state, r.pilotId)} has the lead.`);
}

export type QuickOutcome = 'appointment' | 'signed' | 'not_going_ahead';

/** How it went, as reported by the contractor. A signed job needs the contractor's confirmation. */
export function reportOutcome(state: WorkbenchState, recordId: string, outcome: QuickOutcome, contractorConfirmed: boolean, clock: Clock): Result {
  const r = state.records.find((x) => x.id === recordId);
  if (!r?.handoff) return fail('No handoff for this homeowner.');
  const steps: ((s: WorkbenchState) => Result)[] = [];
  if (!r.handoff.acknowledgedOn) steps.push((s) => contractorCalled(s, recordId, clock));
  const map = { appointment: 'appointment_reported', signed: 'job_won_verified', not_going_ahead: 'not_proceeding' } as const;
  steps.push((s) => recordHandoffOutcome(s, recordId, { outcome: map[outcome], date: clock.today, notes: '', verifiedByContractor: contractorConfirmed, jobValue: null }, clock));
  const label = { appointment: 'Inspection/appointment booked', signed: 'Job signed', not_going_ahead: 'Not going ahead' }[outcome];
  return chain(state, steps, `Recorded: ${label}.`);
}
