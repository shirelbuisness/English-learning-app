import { useCallback, useEffect, useRef, useState } from 'react';
import { lessonContext, units, type Unit } from '../content/index.ts';
import { buildLessonPlan } from '../domain/lessonPlan.ts';
import { isUnitUnlocked } from '../domain/progression.ts';
import type { LearnerRecord, SessionRecord } from '../storage/db.ts';
import { Button, Feedback } from './components.tsx';
import { repo } from './store.ts';
import { he } from './strings.he.ts';

const planLength = new Map(units.map((u) => [u.id, buildLessonPlan(u, lessonContext(u))] as const));

/**
 * Asks the browser not to evict the app's storage (progress + offline files) under pressure.
 * Called from a click, as some browsers require a user gesture. Best effort; never blocks.
 */
function requestPersistentStorage(): void {
  void navigator.storage?.persisted?.().then((already) => (already ? true : navigator.storage.persist())).catch(() => {});
}

/** The unit a learner is working on: the first unlocked unit not yet completed (letters course first), else the last one. */
async function currentUnit(learnerId: string): Promise<{ unit: Unit; session?: SessionRecord }> {
  const completed = await repo.completedLessonIds(learnerId);
  const open = units.filter((u) => isUnitUnlocked(u, completed));
  const unit = open.find((u) => !completed.has(u.id)) ?? open[open.length - 1] ?? units[0]!;
  return { unit, session: await repo.latestSession(learnerId, unit.id) };
}

export function LearnerSelect({ onSelect }: { onSelect: (learner: LearnerRecord) => void }) {
  const [rows, setRows] = useState<{ learner: LearnerRecord; unit: Unit; session?: SessionRecord }[]>([]);
  const [message, setMessage] = useState<{ kind: 'correct' | 'wrong'; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const restoreTarget = useRef<LearnerRecord | null>(null);

  const load = useCallback(() => {
    (async () => {
      const learners = await repo.listLearners();
      setRows(await Promise.all(learners.map(async (learner) => ({ learner, ...(await currentUnit(learner.id)) }))));
    })().catch(() => setRows([]));
  }, []);
  useEffect(load, [load]);

  const restore = async (file: File) => {
    const learner = restoreTarget.current;
    if (!learner) return;
    try {
      const data = JSON.parse(await file.text()) as { learner?: { id?: string } };
      // Refuse another learner's file before asking anything.
      if (data?.learner?.id !== learner.id) {
        setMessage({ kind: 'wrong', text: he.restoreFailed });
        return;
      }
      if (!window.confirm(he.restoreConfirm(learner.displayName))) return;
      await repo.importLearner(learner.id, data);
      setMessage({ kind: 'correct', text: he.restoreDone(learner.displayName) });
      load();
    } catch {
      setMessage({ kind: 'wrong', text: he.restoreFailed });
    }
  };

  const exportLearner = async (learner: LearnerRecord) => {
    const data = await repo.exportLearner(learner.id);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `backup-${learner.id}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    // Revoke later: revoking immediately can cancel the download in some browsers.
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  };

  return (
    <section className="flex flex-col items-center gap-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold">{he.welcome}</h2>
        <p className="mt-2 text-xl text-slate-700">{he.chooseLearner}</p>
      </div>
      {message && <Feedback kind={message.kind}>{message.text}</Feedback>}
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        data-testid="restore-input"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void restore(file);
        }}
      />
      <ul className="grid w-full gap-4 sm:grid-cols-3">
        {rows.map(({ learner, unit, session }) => {
          const plan = planLength.get(unit.id)!;
          const index = session ? Math.max(0, plan.findIndex((s) => s.id === session.currentStepId)) : 0;
          const status = he.unitStatus(
            unit.titleHe,
            !session ? he.notStarted : session.status === 'completed' ? he.completed : he.inProgress(index + 1, plan.length),
          );
          const action = he.chooseThis;
          return (
            <li key={learner.id} className="flex flex-col items-center gap-3 rounded-2xl bg-white p-5 shadow" data-testid={`learner-${learner.id}`}>
              <span className="text-6xl" aria-hidden="true">{learner.avatar}</span>
              <span className="text-2xl font-bold">{learner.displayName}</span>
              <span className="text-slate-600" data-testid="learner-status">{status}</span>
              <Button
                onClick={() => {
                  requestPersistentStorage();
                  onSelect(learner);
                }}
                ariaLabel={`${action}: ${learner.displayName}`}
              >
                {action}
              </Button>
              <div className="flex flex-wrap justify-center">
                <Button variant="ghost" onClick={() => exportLearner(learner)} ariaLabel={`${he.backup}: ${learner.displayName}`}>
                  <span title={he.backupHint}>{he.backup}</span>
                </Button>
                <Button
                  variant="ghost"
                  ariaLabel={`${he.restore}: ${learner.displayName}`}
                  onClick={() => {
                    restoreTarget.current = learner;
                    fileInput.current?.click();
                  }}
                >
                  {he.restore}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
