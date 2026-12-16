import { useState } from 'react';
import { approveDrafts, submitForApproval, type BatchOutcome } from '../domain/records.ts';
import { contractorFirstName } from '../domain/shortcuts.ts';
import { approvalBatch, type ApprovalBatch } from '../domain/touchpoints.ts';
import type { Pilot } from '../domain/types.ts';
import { CopyPanel } from './CopyPanel.tsx';
import { Button } from './shared.tsx';
import type { Workbench } from './useWorkbench.ts';

/**
 * "Get the contractor's OK" in one place: copy every prepared message as one
 * numbered text, then record "Approved" when they reply. Each message is
 * revalidated by the domain at approval; copying alone changes nothing.
 */
export function ApprovalBatchFlow({ wb, pilot, onResult }: { wb: Workbench; pilot: Pilot; onResult?: (verb: string, outcome: BatchOutcome) => void }) {
  const [open, setOpen] = useState<ApprovalBatch | null>(null);
  const who = contractorFirstName(wb.state, pilot.id);
  const pending = approvalBatch(wb.state, pilot.id).items.length;

  const report = (verb: string, outcome?: BatchOutcome) => {
    if (outcome) onResult?.(verb, outcome);
  };
  const markSent = (b: ApprovalBatch) => {
    const drafts = b.items.filter((i) => i.status === 'draft').map((i) => i.touchId);
    if (drafts.length === 0) return wb.notify('success', `Already marked as sent to ${who}.`);
    const r = wb.run((s, c) => submitForApproval(s, drafts, c), { quiet: true });
    if (r.ok) {
      report('sent for approval', r.batch);
      wb.notify('success', `Marked ${drafts.length} as sent to ${who}. Record the reply when it comes.`);
      setOpen({ ...b, items: b.items.map((i) => ({ ...i, status: 'awaiting_approval' as const })) });
    }
  };
  const approved = (b: ApprovalBatch) => {
    const drafts = b.items.filter((i) => i.status === 'draft').map((i) => i.touchId);
    if (drafts.length > 0 && !wb.run((s, c) => submitForApproval(s, drafts, c), { quiet: true }).ok) return;
    const r = wb.run((s, c) => approveDrafts(s, b.items.map((i) => i.touchId), c), { quiet: true });
    if (r.ok && r.batch) {
      report('approved', r.batch);
      const { done, blocked } = r.batch;
      wb.notify(blocked.length ? 'warning' : 'success', `${done.length} approved by ${who}${blocked.length ? `; ${blocked.length} held back (${blocked.map((x) => `${x.name}: ${x.reasons[0]}`).join('; ')})` : ''}. Nothing is sent until you send it.`);
    }
    setOpen(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-navy-100 bg-navy-50 px-4 py-3">
        <p className="me-auto text-sm text-navy-900">
          {pending > 0 ? (
            <>
              <strong>{pending} message{pending === 1 ? '' : 's'}</strong> waiting for {who}’s OK. Copy them as one text; {who} replies “Approved”.
            </>
          ) : (
            <>Nothing waiting for {who}’s OK.</>
          )}
        </p>
        <Button variant="primary" disabled={pending === 0} onClick={() => setOpen(approvalBatch(wb.state, pilot.id))}>
          Copy for {who}’s OK
        </Button>
      </div>
      {open && (
        <CopyPanel
          title={`For ${who}’s OK · ${open.items.length} message${open.items.length === 1 ? '' : 's'}`}
          text={open.text}
          hint={`Paste into a text or email to ${who}. Nothing is approved until you record the reply below.`}
          onClose={() => setOpen(null)}
        >
          <Button onClick={() => markSent(open)}>I sent it to {who}</Button>
          <Button variant="confirm" onClick={() => approved(open)}>{who} replied “Approved”: approve all {open.items.length}</Button>
          <span className="text-xs text-slate-500">Approved only some? Close this and open those homeowners instead. Every message is re-checked when you approve.</span>
        </CopyPanel>
      )}
    </div>
  );
}
