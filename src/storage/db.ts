import Dexie, { type Table } from 'dexie';
import type { Skill } from '../content/types.ts';
import type { StepProgress } from '../domain/stepProgress.ts';

export interface LearnerRecord {
  /** Stable local learner ID. Never derived from list position. */
  id: string;
  displayName: string;
  avatar: string;
  createdAt: number;
}

export interface SessionRecord {
  id: string;
  learnerId: string;
  lessonId: string;
  status: 'active' | 'completed';
  /** Stable step ID the learner is on (resume point). */
  currentStepId: string;
  startedAt: number;
  updatedAt: number;
  completedAt?: number;
}

export interface StepProgressRecord extends StepProgress {
  learnerId: string;
  sessionId: string;
  updatedAt: number;
}

export interface AttemptRecord {
  id: string;
  learnerId: string;
  sessionId: string;
  lessonId: string;
  stepId: string;
  /** Content item assessed (word or grapheme ID). */
  itemId: string;
  skill: Skill;
  mode: 'practice' | 'assessment';
  /** The learner's response: chosen option ID, or spelled text. */
  response: string;
  correct: boolean;
  round: number;
  attemptIndex: number;
  firstResponse: boolean;
  assisted: boolean;
  /** Derived for convenience: assessment && firstResponse && !assisted. */
  independent: boolean;
  timestamp: number;
}

export const DEFAULT_LEARNERS: Omit<LearnerRecord, 'createdAt'>[] = [
  { id: 'learner-lion', displayName: 'אריה', avatar: '🦁' },
  { id: 'learner-dolphin', displayName: 'דולפין', avatar: '🐬' },
  { id: 'learner-eagle', displayName: 'נשר', avatar: '🦅' },
];

export class LearningDb extends Dexie {
  learners!: Table<LearnerRecord, string>;
  sessions!: Table<SessionRecord, string>;
  stepProgress!: Table<StepProgressRecord, [string, string]>;
  attempts!: Table<AttemptRecord, string>;

  constructor(name = 'english-learning-app') {
    super(name);
    // Schema version 1. Future changes must add db.version(2) with an .upgrade() that migrates
    // existing rows; never edit a released version in place.
    this.version(1).stores({
      learners: 'id',
      sessions: 'id, learnerId, [learnerId+lessonId+status]',
      stepProgress: '[sessionId+stepId], learnerId, [learnerId+sessionId]',
      attempts: 'id, learnerId, [learnerId+sessionId], [learnerId+skill], timestamp',
    });
    this.on('populate', (tx) => {
      const now = Date.now();
      return tx.table('learners').bulkAdd(DEFAULT_LEARNERS.map((l) => ({ ...l, createdAt: now })));
    });
  }
}
