import { useMemo, useState, type ReactNode } from 'react';
import { formatShortDate, formatUsd } from '../domain/dates.ts';
import { buildQueue, workflowStatus, type QueueItem } from '../domain/queue.ts';
import { lastContacted, openTouch, pendingReply, prepareDraft, replyTextOf, setEligibility } from '../domain/records.ts';
import { contractorCalled, contractorFirstName, logReply, markSentToday, passToContractor, reportOutcome } from '../domain/shortcuts.ts';
import { warmLeadCard } from '../domain/touchpoints.ts';
import { CHANNEL_LABELS, POSITIVE_OUTCOMES, type EstimateRecord, type Outcome, type Pilot } from '../domain/types.ts';
import { href, type Route } from './App.tsx';
import { ApprovalBatchFlow } from './ApprovalBatchFlow.tsx';
import { copyText, CopyPanel } from './CopyPanel.tsx';
import { Button, cx, Empty } from './shared.tsx';
import { now, type Workbench } from './useWorkbench.ts';

/*
 * The operator's home screen: who needs something, what to do, what to say.
 * One card per homeowner, one main button per card, in working order.
 * Every button calls a domain command; rules and confirmations are unchanged.
 */

const REPLY_CHOICES: [Exclude<Outcome, 'no_response'>, string][] = [
  ['callback', 'Wants a call'],
  ['inspection', 'Wants an inspection'],
  ['revised_estimate', 'Wants a new quote'],
  ['interested', 'Interested'],
  ['not_interested', 'Not interested'],
  ['opted_out', 'Stop / don’t contact'],
  ['other', 'Something else'],
];

export function TodayPage({ wb, pilot, go }: { wb: Workbench; pilot: Pilot | null; go: (r: Route) => void }) {
  const { state } = wb;
  const today = now().today;
  const [lead, setLead] = useState<{ name: string; text: string } | null>(null);
  const items = useMemo(() => (pilot ? buildQueue(state, today, { pilotId: pilot.id }) : []), [state, pilot, today]);

  if (!pilot) {
    return (
      <Empty>
        No client yet. Start with <a className="underline" href={href({ page: 'setup' })}>Clients</a>, or load the sample pipeline.
      </Empty>
    );
  }

  const who = contractorFirstName(state, pilot.id);
  const rec = (id: string) => state.records.find((r) => r.id === id)!;
  const of = (...kinds: QueueItem['kind'][]) => items.filter((i) => kinds.includes(i.kind));
  const hot = of('reply', 'create_handoff', 'notify_contractor');
  const send = of('contact_due', 'revise_draft');
  const ok = of('finish_draft', 'awaiting_approval');
  const write = of('prepare_draft');
  const check = of('review');
  const howItWent = of('await_ack', 'await_outcome');
  const waiting = state.records.filter((r) => r.pilotId === pilot.id && !items.some((i) => i.recordId === r.id) && ['in_sequence', 'approved'].includes(workflowStatus(state, r)));
  const records = state.records.filter((r) => r.pilotId === pilot.id);
  const todo = hot.length + send.length + ok.length + write.length + check.length + howItWent.length;

  const showLead = (r: EstimateRecord, s = wb.state) => {
    const text = warmLeadCard(s, r.id, now().today);
    if (text) {
      setLead({ name: r.customerName, text });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-navy-900">Today</h1>
        <p className="text-sm text-slate-600">
          {records.length === 0
            ? 'No quotes yet.'
            : todo === 0
              ? `All caught up for ${who}. Nothing needs you right now.`
              : `${todo} thing${todo === 1 ? '' : 's'} to do for ${who}${hot.length ? `, including ${hot.length} homeowner${hot.length === 1 ? '' : 's'} who want${hot.length === 1 ? 's' : ''} to talk` : ''}.`}
        </p>
      </header>

      {records.length === 0 && (
        <Empty>
          Add {who}’s stale quotes to get started. <a className="underline" href={href({ page: 'import' })}>Add quotes</a>
        </Empty>
      )}

      {lead && <CopyPanel title={`Lead for ${who} · ${lead.name}`} text={lead.text} hint={`Text this to ${who} now, so they can call back while it’s warm.`} onClose={() => setLead(null)} />}

      <Section title="Wants to talk" tone="hot" items={hot}>
        {hot.map((i) => (
          <ReplyCard key={i.key} wb={wb} item={i} record={rec(i.recordId)} who={who} onLead={showLead} />
        ))}
      </Section>

      <Section title="Send today" items={send} hint={`Send from ${who}’s inbox or phone, then tap “I sent it”.`}>
        {send.map((i) => (
          <SendCard key={i.key} wb={wb} item={i} record={rec(i.recordId)} />
        ))}
      </Section>

      {(ok.length > 0 || write.length > 0) && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">Get {who}’s OK</h2>
          <ApprovalBatchFlow wb={wb} pilot={pilot} />
          {ok.map((i) => {
            const r = rec(i.recordId);
            const t = openTouch(r);
            return (
              <Card key={i.key} record={r} meta={t ? `${CHANNEL_LABELS[t.channel]} · step ${t.step}${t.status === 'awaiting_approval' ? ` · sent to ${who}` : ''}` : undefined} context={t ? firstLine(t.draft) : undefined}>
                <Button size="sm" variant="secondary" onClick={() => go({ page: 'record', id: r.id })}>Read / edit</Button>
              </Card>
            );
          })}
          {write.map((i) => {
            const r = rec(i.recordId);
            return (
              <Card key={i.key} record={r} meta={stepName(i.detail)} context={r.notes ? `“${r.notes}”` : undefined}>
                <Button size="sm" variant="primary" onClick={() => wb.run((s, c) => prepareDraft(s, r.id, c))}>Write message</Button>
              </Card>
            );
          })}
        </section>
      )}

      <Section title="Check these quotes" items={check} hint="Make sure it’s OK to follow up before anything is written.">
        {check.map((i) => {
          const r = rec(i.recordId);
          return (
            <Card key={i.key} record={r} context={<span className="text-amber-900">{r.eligibility.source === 'operator' || r.eligibility.source === 'contractor' ? r.eligibility.reason : i.detail}</span>}>
              <Button size="sm" variant="confirm" onClick={() => wb.run((s, c) => setEligibility(s, r.id, 'eligible', '', c))}>OK to follow up</Button>
              <Button size="sm" variant="ghost" onClick={() => go({ page: 'record', id: r.id })}>Details</Button>
            </Card>
          );
        })}
      </Section>

      <Section title={`Ask ${who} how it went`} items={howItWent}>
        {howItWent.map((i) => (
          <OutcomeCard key={i.key} wb={wb} item={i} record={rec(i.recordId)} who={who} />
        ))}
      </Section>

      {waiting.length > 0 && (
        <details className="rounded-lg border border-slate-200 bg-white">
          <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-navy-900 select-none">
            Waiting to hear back ({waiting.length}) <span className="font-normal text-slate-500">· log a reply when one comes in</span>
          </summary>
          <div className="space-y-2 border-t border-slate-100 p-3">
            {waiting.map((r) => (
              <WaitingCard key={r.id} wb={wb} record={r} />
            ))}
          </div>
        </details>
      )}

      <p className="pt-2 text-center text-xs text-slate-500">
        Need filters or to approve only some messages? <a className="underline" href={href({ page: 'queue' })}>Full work list</a>
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

/** "Step 2 (day 4) · …" → "Follow-up (day 4)". */
function stepName(detail: string): string {
  const m = /^Step (\d+) \(day (\d+)\)/.exec(detail);
  if (!m) return detail.split(' · ')[0] ?? detail;
  const step = Number(m[1]);
  return `${step === 1 ? 'First message' : step >= 3 ? 'Last follow-up' : 'Follow-up'}${step > 1 ? ` (day ${m[2]})` : ''}`;
}

function firstLine(text: string): string {
  const line = text.split('\n').map((l) => l.trim()).filter((l) => l && !/^hi\b/i.test(l))[0] ?? text;
  return line.length > 140 ? `${line.slice(0, 137)}…` : line;
}

function Section({ title, items, hint, tone, children }: { title: string; items: unknown[]; hint?: string; tone?: 'hot'; children: ReactNode }) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-2">
      <div>
        <h2 className={cx('text-sm font-semibold tracking-wide uppercase', tone === 'hot' ? 'text-red-800' : 'text-slate-500')}>
          {title} <span className="font-normal">({items.length})</span>
        </h2>
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Card({ record: r, meta, context, children, tone }: { record: EstimateRecord; meta?: string; context?: ReactNode; children: ReactNode; tone?: 'hot' }) {
  return (
    <article className={cx('rounded-lg border bg-white p-4', tone === 'hot' ? 'border-red-200 shadow-sm' : 'border-slate-200')}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <a href={href({ page: 'record', id: r.id })} className="text-base font-semibold text-navy-900 hover:underline">
          {r.customerName}
        </a>
        <span className="text-sm text-slate-600 tabular-nums">
          {formatUsd(r.estimateAmount)}
          {r.estimateRef && <span className="text-slate-400"> · {r.estimateRef}</span>}
        </span>
      </div>
      {meta && <div className="text-xs text-slate-500">{meta}</div>}
      {context && <div className="mt-1.5 text-sm text-slate-700">{context}</div>}
      <div className="mt-3 flex flex-wrap items-center gap-2">{children}</div>
    </article>
  );
}

function ReplyCard({ wb, item, record: r, who, onLead }: { wb: Workbench; item: QueueItem; record: EstimateRecord; who: string; onLead: (r: EstimateRecord, s?: Workbench['state']) => void }) {
  const [confirm, setConfirm] = useState(false);
  const reply = pendingReply(r);
  const said = reply ? replyTextOf(reply) : '';
  const canPass = item.kind === 'reply' && reply?.outcome && POSITIVE_OUTCOMES.has(reply.outcome);
  return (
    <Card record={r} tone="hot" meta={reply?.outcome ? `Replied ${formatShortDate(reply.repliedOn ?? reply.contactedOn)} · ${CHANNEL_LABELS[reply.channel]}` : item.label} context={said ? <q className="italic">{said}</q> : item.detail}>
      {item.kind === 'notify_contractor' ? (
        <Button size="sm" variant="primary" onClick={() => onLead(r)}>Copy lead for {who}</Button>
      ) : canPass ? (
        <>
          <label className="flex w-full items-start gap-2 text-sm text-slate-700">
            <input type="checkbox" className="mt-0.5 size-4 accent-navy-800" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
            They said the job is still open and want a next step.
          </label>
          <Button
            variant="primary"
            disabled={!confirm}
            onClick={() => {
              const res = wb.run((s, c) => passToContractor(s, r.id, confirm, c));
              if (res.ok) onLead(r, res.state);
            }}
          >
            Pass to {who}
          </Button>
          <a className="text-sm text-slate-600 underline" href={href({ page: 'record', id: r.id })}>Not really, open it</a>
        </>
      ) : (
        <a className="text-sm font-medium text-navy-800 underline" href={href({ page: 'record', id: r.id })}>Open to sort it out</a>
      )}
    </Card>
  );
}

function SendCard({ wb, item, record: r }: { wb: Workbench; item: QueueItem; record: EstimateRecord }) {
  const t = openTouch(r);
  const [asking, setAsking] = useState(false);
  if (!t || item.kind === 'revise_draft') {
    return (
      <Card record={r} context={<span className="text-amber-900">The quote changed after this message was approved. Revise it and get it OK’d again.</span>}>
        <a className="text-sm font-medium text-navy-800 underline" href={href({ page: 'record', id: r.id })}>Revise message</a>
      </Card>
    );
  }
  return (
    <Card record={r} meta={`${CHANNEL_LABELS[t.channel]} · step ${t.step} · approved`} context={firstLine(t.draft)}>
      <Button
        size="sm"
        variant="secondary"
        onClick={async () => {
          const copied = await copyText(t.draft);
          wb.notify(copied ? 'success' : 'warning', copied ? 'Message copied. Paste it into the email or text.' : 'Copy blocked by the browser. Open the homeowner to copy it.');
        }}
      >
        Copy message
      </Button>
      {asking ? (
        <>
          <span className="text-sm text-slate-700">Sent by {CHANNEL_LABELS[t.channel].toLowerCase()} today?</span>
          <Button size="sm" variant="confirm" onClick={() => wb.run((s, c) => markSentToday(s, t.id, true, c)).ok && setAsking(false)}>Yes, record it</Button>
          <Button size="sm" variant="ghost" onClick={() => setAsking(false)}>Not yet</Button>
        </>
      ) : (
        <Button size="sm" variant="primary" onClick={() => setAsking(true)}>I sent it</Button>
      )}
    </Card>
  );
}

function OutcomeCard({ wb, item, record: r, who }: { wb: Workbench; item: QueueItem; record: EstimateRecord; who: string }) {
  const name = r.customerName.split(/\s+/)[0];
  if (item.kind === 'await_ack') {
    return (
      <Card record={r} meta={`Passed to ${who} ${formatShortDate(r.handoff?.notifiedOn)}`} context={`Has ${who} called ${name} back?`}>
        <Button size="sm" variant="primary" onClick={() => wb.run((s, c) => contractorCalled(s, r.id, c))}>Yes, {who} called</Button>
        <span className="text-xs text-slate-500">Not yet? Nudge {who} by text.</span>
      </Card>
    );
  }
  return (
    <Card record={r} meta={`${who} called ${formatShortDate(r.handoff?.acknowledgedOn)}`} context="How did it go?">
      <Button size="sm" variant="secondary" onClick={() => wb.run((s, c) => reportOutcome(s, r.id, 'appointment', false, c))}>Inspection booked</Button>
      <Button
        size="sm"
        variant="confirm"
        onClick={() => window.confirm(`Did ${who} confirm ${name} signed?`) && wb.run((s, c) => reportOutcome(s, r.id, 'signed', true, c))}
      >
        Signed
      </Button>
      <Button size="sm" variant="ghost" onClick={() => wb.run((s, c) => reportOutcome(s, r.id, 'not_going_ahead', false, c))}>Not going ahead</Button>
    </Card>
  );
}

function WaitingCard({ wb, record: r }: { wb: Workbench; record: EstimateRecord }) {
  const [open, setOpen] = useState(false);
  const [outcome, setOutcome] = useState<Exclude<Outcome, 'no_response'>>('callback');
  const [said, setSaid] = useState('');
  const last = lastContacted(r);
  const t = openTouch(r);
  return (
    <Card record={r} meta={last ? `Last message ${formatShortDate(last.contactedOn)} · ${CHANNEL_LABELS[last.channel]}` : t ? `Next message approved, due later` : undefined}>
      {!last ? (
        <span className="text-xs text-slate-500">Nothing sent yet.</span>
      ) : open ? (
        <div className="w-full space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {REPLY_CHOICES.map(([o, label]) => (
              <button
                key={o}
                type="button"
                onClick={() => setOutcome(o)}
                aria-pressed={outcome === o}
                className={cx('rounded-full px-3 py-1 text-sm ring-1 ring-inset', outcome === o ? 'bg-navy-800 text-white ring-navy-800' : 'bg-white text-slate-700 ring-slate-300')}
              >
                {label}
              </button>
            ))}
          </div>
          <textarea rows={2} value={said} onChange={(e) => setSaid(e.target.value)} placeholder="What they said (their words)" className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm" />
          <div className="flex gap-2">
            <Button size="sm" variant="primary" onClick={() => wb.run((s, c) => logReply(s, r.id, outcome, said, c)).ok && setOpen(false)}>Save reply</Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>Log a reply</Button>
      )}
    </Card>
  );
}
