import { useEffect, useMemo, useState } from 'react';
import { lessonContext, type Unit } from '../content/index.ts';
import { buildLessonPlan, isQuestionStep, type QuestionStep } from '../domain/lessonPlan.ts';
import { applyAnswer, initialProgress, markHintUsed, type AttemptFacts, type StepProgress } from '../domain/stepProgress.ts';
import type { LearnerRecord, SessionRecord } from '../storage/db.ts';
import { stopAudio } from './audio.ts';
import { Button, Feedback } from './components.tsx';
import { StepView, type LessonActions } from './steps.tsx';
import { repo } from './store.ts';
import { he } from './strings.he.ts';

export function LessonScreen({ learner, unit, onExit }: { learner: LearnerRecord; unit: Unit; onExit: () => void }) {
  const plan = useMemo(() => buildLessonPlan(unit, lessonContext(unit)), [unit]);
  const [session, setSession] = useState<SessionRecord | null>(null);
  const [progress, setProgress] = useState<Map<string, StepProgress>>(new Map());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // A completed lesson opens on its summary; otherwise resume or start.
      const latest = await repo.latestSession(learner.id, unit.id);
      const s = latest?.status === 'completed' ? latest : await repo.startOrResume(learner.id, unit.id, plan[0]!.id);
      const p = await repo.getStepProgress(learner.id, s.id);
      if (!cancelled) {
        setSession(s);
        setProgress(p);
      }
    })().catch(() => setError(he.saveError));
    return () => {
      cancelled = true;
      stopAudio();
    };
  }, [learner.id, unit.id, plan]);

  if (!session) {
    return <p className="text-center text-xl">{error ?? '…'}</p>;
  }

  const found = plan.findIndex((s) => s.id === session.currentStepId);
  // If the saved step no longer exists (content changed): a completed unit shows its summary,
  // an active one continues at the first unfinished question, never re-asking finished ones.
  const index =
    found >= 0
      ? found
      : session.status === 'completed'
        ? plan.length - 1
        : Math.max(0, plan.findIndex((s) => isQuestionStep(s) && !progress.get(s.id)?.done));
  const step = plan[index]!;
  const stepProgress = progress.get(step.id) ?? initialProgress(step.id);

  const guard = async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    try {
      setError(null);
      return await fn();
    } catch {
      setError(he.saveError);
      return undefined;
    }
  };

  const actions: LessonActions = {
    learnerId: learner.id,
    sessionId: session.id,
    unit,
    goNext: () =>
      guard(async () => {
        stopAudio();
        const next = plan[index + 1];
        if (!next) return;
        const completing = next.kind === 'complete';
        await repo.moveToStep(learner.id, session.id, next.id, completing);
        setSession({ ...session, currentStepId: next.id, ...(completing ? { status: 'completed' as const } : {}) });
      }).then(() => undefined),
    answer: async (q: QuestionStep, response: string, correct: boolean, itemId: string, extra?: Partial<StepProgress>) => {
      const result = await guard(async () => {
        const current = progress.get(q.id) ?? initialProgress(q.id);
        if (current.done) return undefined; // already answered; never record again
        const { next, attempt } = applyAnswer(q, current, correct);
        const saved: StepProgress = { ...next, ...extra };
        await repo.recordAttempt(
          learner.id,
          session.id,
          { lessonId: unit.id, stepId: q.id, itemId, skill: q.skill, mode: q.mode, response, ...attempt },
          saved,
        );
        setProgress((prev) => new Map(prev).set(q.id, saved));
        return { next: saved, attempt };
      });
      return result as { next: StepProgress; attempt: AttemptFacts } | undefined;
    },
    useHint: (q: QuestionStep) =>
      guard(async () => {
        const updated = markHintUsed(q, progress.get(q.id) ?? initialProgress(q.id));
        await repo.saveStepProgress(learner.id, session.id, updated);
        setProgress((prev) => new Map(prev).set(q.id, updated));
      }).then(() => undefined),
    saveDraft: (q: QuestionStep, tileIds: string[]) => {
      const updated = { ...(progress.get(q.id) ?? initialProgress(q.id)), draftTileIds: tileIds };
      setProgress((prev) => new Map(prev).set(q.id, updated));
      void repo.saveStepProgress(learner.id, session.id, updated).catch(() => setError(he.saveError));
    },
    restart: () =>
      guard(async () => {
        const s = await repo.startOrResume(learner.id, unit.id, plan[0]!.id);
        setProgress(new Map());
        setSession(s);
      }).then(() => undefined),
    exit: onExit,
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-2 text-xl font-bold">
          <span aria-hidden="true">{learner.avatar}</span>
          <bdi>{learner.displayName}</bdi>
        </span>
        <span className="text-slate-600" data-testid="step-counter">
          {he.stepOf(index + 1, plan.length)}
        </span>
        <Button variant="secondary" onClick={onExit}>
          {he.exit}
        </Button>
      </header>
      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
        <div className="h-full bg-blue-500" style={{ inlineSize: `${((index + 1) / plan.length) * 100}%` }} />
      </div>
      {error && <Feedback kind="wrong">{error}</Feedback>}
      <main className="rounded-3xl bg-white p-6 shadow sm:p-10" data-step-id={step.id} data-step-kind={step.kind}>
        <StepView key={`${session.id}:${step.id}`} step={step} progress={stepProgress} actions={actions} />
      </main>
    </div>
  );
}
