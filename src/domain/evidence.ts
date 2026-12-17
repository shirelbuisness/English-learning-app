import type { Skill } from '../content/types.ts';
import { isIndependent } from './stepProgress.ts';

export interface AttemptLike {
  stepId: string;
  skill: Skill;
  mode: 'practice' | 'assessment';
  correct: boolean;
  firstResponse: boolean;
  assisted: boolean;
}

export interface SkillEvidence {
  /** Assessment items with a recorded first response. */
  assessedItems: number;
  /** Assessment items answered correctly on the first, unassisted response. */
  independentCorrect: number;
  /** Practice attempts and how many were correct (any support). */
  practiceAttempts: number;
  practiceCorrect: number;
}

export const SKILLS: Skill[] = ['listening', 'gpc', 'decoding', 'spelling', 'sentences', 'phrases', 'replies', 'comprehension'];

/** Evidence per skill, kept separate on purpose: there is no combined score. */
export function summarizeEvidence(attempts: AttemptLike[]): Record<Skill, SkillEvidence> {
  const out = Object.fromEntries(
    SKILLS.map((s) => [s, { assessedItems: 0, independentCorrect: 0, practiceAttempts: 0, practiceCorrect: 0 }]),
  ) as Record<Skill, SkillEvidence>;
  const seen = new Set<string>();
  for (const a of attempts) {
    const e = out[a.skill];
    if (a.mode === 'practice') {
      e.practiceAttempts++;
      if (a.correct) e.practiceCorrect++;
      continue;
    }
    if (a.firstResponse && !seen.has(a.stepId)) {
      seen.add(a.stepId);
      e.assessedItems++;
      if (a.correct && isIndependent(a)) e.independentCorrect++;
    }
  }
  return out;
}
