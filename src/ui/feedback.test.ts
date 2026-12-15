import { describe, expect, it } from 'vitest';
import { unit1 } from '../content/unit1.ts';
import { buildLessonPlan, type QuestionStep } from '../domain/lessonPlan.ts';
import { applyAnswer, initialProgress } from '../domain/stepProgress.ts';
import { correctFeedback } from './feedback.ts';
import { he } from './strings.he.ts';

const plan = buildLessonPlan(unit1);
const practice = plan.find((s) => s.id === 'unit-1.listen.practice.w.map') as QuestionStep;
const assessment = plan.find((s) => s.id === 'unit-1.assess.listening.w.tap') as QuestionStep;

function answerAfterTwoErrors(step: QuestionStep) {
  let p = initialProgress(step.id);
  p = applyAnswer(step, p, false).next;
  p = applyAnswer(step, p, false).next;
  return applyAnswer(step, p, true).attempt;
}

describe('feedback after a revealed answer (regression)', () => {
  it('never praises a correct click on a revealed answer, in practice or assessment', () => {
    for (const step of [practice, assessment]) {
      const attempt = answerAfterTwoErrors(step);
      expect(attempt.afterReveal).toBe(true);
      expect(attempt.assisted).toBe(true);
      expect(attempt.firstResponse).toBe(false);
      const key = correctFeedback(step.mode, attempt.afterReveal);
      expect(key).toBe('revealedDone');
      expect(he.feedback[key]).toBe('עכשיו ראיתם את התשובה. ננסה עוד אחד.');
      expect(he.feedback[key]).not.toContain('כל הכבוד');
    }
  });

  it('keeps praise for genuine success and the retry message for a first wrong answer', () => {
    const first = applyAnswer(practice, initialProgress(practice.id), true).attempt;
    expect(first.afterReveal).toBe(false);
    expect(he.feedback[correctFeedback('practice', first.afterReveal)]).toBe('נכון! כל הכבוד.');
    expect(correctFeedback('assessment', false)).toBe('assessmentDone');
    expect(he.feedback.assessmentWrong).toBe('לא בדיוק. אפשר לנסות שוב.');
  });

  it('one wrong answer then a correct one is assisted but not "after reveal"', () => {
    const p = applyAnswer(practice, initialProgress(practice.id), false).next;
    const retry = applyAnswer(practice, p, true).attempt;
    expect(retry).toMatchObject({ firstResponse: false, assisted: true, afterReveal: false });
  });
});
