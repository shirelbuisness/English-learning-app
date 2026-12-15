import type { Mode } from '../domain/lessonPlan.ts';

export type CorrectFeedback = 'correct' | 'assessmentDone' | 'revealedDone';

/**
 * Message after a correct response. A response given after the answer was revealed never gets
 * praise that implies independent success.
 */
export function correctFeedback(mode: Mode, afterReveal: boolean): CorrectFeedback {
  if (afterReveal) return 'revealedDone';
  return mode === 'assessment' ? 'assessmentDone' : 'correct';
}
