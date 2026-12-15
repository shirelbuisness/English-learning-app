import type { QuestionStep } from './lessonPlan.ts';

/** Persisted state of one step within one session. */
export interface StepProgress {
  stepId: string;
  /** Current question round (0-based). A new round means a new question. */
  round: number;
  /** Answers already given in the current round. */
  attemptsInRound: number;
  /** A hint was used in the current round (practice only). */
  hintUsedInRound: boolean;
  /** The correct answer was shown in the current round after repeated errors. */
  revealedInRound: boolean;
  /** Rounds answered correctly on the first try without help. */
  firstTryCorrect: number;
  roundsCompleted: number;
  done: boolean;
  /** Unsubmitted spelling tiles, so an interrupted question can be restored. */
  draftTileIds?: string[];
}

export interface AttemptFacts {
  round: number;
  attemptIndex: number;
  firstResponse: boolean;
  /** A hint, a revealed answer, or a retry after corrective feedback was involved. */
  assisted: boolean;
  /** The correct answer had been revealed to the learner before this response. */
  afterReveal: boolean;
  correct: boolean;
}

/** After this many wrong answers in a round the correct answer is revealed. */
export const REVEAL_AFTER_ERRORS = 2;

export function initialProgress(stepId: string): StepProgress {
  return {
    stepId,
    round: 0,
    attemptsInRound: 0,
    hintUsedInRound: false,
    revealedInRound: false,
    firstTryCorrect: 0,
    roundsCompleted: 0,
    done: false,
  };
}

export function markHintUsed(step: QuestionStep, p: StepProgress): StepProgress {
  if (step.mode === 'assessment') return p; // no hints during assessment
  return { ...p, hintUsedInRound: true };
}

export function applyAnswer(
  step: QuestionStep,
  p: StepProgress,
  correct: boolean,
): { next: StepProgress; attempt: AttemptFacts } {
  // A finished step must never record further attempts (e.g. after a reload on its feedback screen).
  if (p.done) throw new Error(`Step ${p.stepId} is already done`);
  const attemptIndex = p.attemptsInRound;
  const firstResponse = attemptIndex === 0;
  const assisted = p.hintUsedInRound || p.revealedInRound || !firstResponse;
  const attempt: AttemptFacts = { round: p.round, attemptIndex, firstResponse, assisted, afterReveal: p.revealedInRound, correct };

  if (!correct) {
    const attemptsInRound = attemptIndex + 1;
    return {
      next: {
        ...p,
        attemptsInRound,
        revealedInRound: p.revealedInRound || attemptsInRound >= REVEAL_AFTER_ERRORS,
      },
      attempt,
    };
  }

  const firstTryCorrect = p.firstTryCorrect + (firstResponse && !assisted ? 1 : 0);
  const roundsCompleted = p.roundsCompleted + 1;
  const done =
    step.mode === 'assessment'
      ? true
      : firstTryCorrect >= step.requiredCorrect || roundsCompleted >= step.maxRounds;
  return {
    next: {
      stepId: p.stepId,
      round: done ? p.round : p.round + 1,
      attemptsInRound: 0,
      hintUsedInRound: false,
      revealedInRound: false,
      firstTryCorrect,
      roundsCompleted,
      done,
    },
    attempt,
  };
}

/** Independent evidence: assessment, first response, no help of any kind. */
export function isIndependent(a: { mode: 'practice' | 'assessment'; firstResponse: boolean; assisted: boolean }): boolean {
  return a.mode === 'assessment' && a.firstResponse && !a.assisted;
}
