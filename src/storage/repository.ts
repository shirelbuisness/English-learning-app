import { isIndependent, type StepProgress } from '../domain/stepProgress.ts';
import type { AttemptRecord, LearnerRecord, LearningDb, SessionRecord, StepProgressRecord } from './db.ts';

export const BACKUP_FORMAT = 'english-learning-app/learner-backup';

export interface LearnerBackup {
  format: typeof BACKUP_FORMAT;
  version: 1;
  exportedAt: string;
  learner: LearnerRecord | undefined;
  sessions: SessionRecord[];
  stepProgress: StepProgressRecord[];
  attempts: AttemptRecord[];
}

export class BackupError extends Error {
  constructor(readonly reason: 'not-a-backup' | 'other-learner' | 'malformed' | 'unknown-learner') {
    super(`Backup rejected: ${reason}`);
  }
}

/** All learner data access. Every learner-specific call is scoped by learnerId. */
export class LearningRepository {
  constructor(private readonly db: LearningDb) {}

  listLearners(): Promise<LearnerRecord[]> {
    return this.db.learners.toArray();
  }

  /** The session the learner should resume, if any. */
  async findActiveSession(learnerId: string, lessonId: string): Promise<SessionRecord | undefined> {
    const rows = await this.db.sessions
      .where('[learnerId+lessonId+status]')
      .equals([learnerId, lessonId, 'active'])
      .toArray();
    return rows.sort((a, b) => b.updatedAt - a.updatedAt)[0];
  }

  async latestSession(learnerId: string, lessonId: string): Promise<SessionRecord | undefined> {
    const rows = await this.db.sessions.where('learnerId').equals(learnerId).toArray();
    // Newest first (updatedAt, then startedAt); an active session wins any remaining tie.
    return rows
      .filter((s) => s.lessonId === lessonId)
      .sort((a, b) => b.updatedAt - a.updatedAt || b.startedAt - a.startedAt || Number(b.status === 'active') - Number(a.status === 'active'))[0];
  }

  /** Units this learner has completed at least once. */
  async completedLessonIds(learnerId: string): Promise<Set<string>> {
    const rows = await this.db.sessions.where('learnerId').equals(learnerId).toArray();
    return new Set(rows.filter((s) => s.status === 'completed').map((s) => s.lessonId));
  }

  /** Returns the active session or starts a new one. Never touches another learner's data. */
  async startOrResume(learnerId: string, lessonId: string, firstStepId: string): Promise<SessionRecord> {
    return this.db.transaction('rw', this.db.learners, this.db.sessions, async () => {
      if (!(await this.db.learners.get(learnerId))) throw new Error(`Unknown learner ${learnerId}`);
      const existing = await this.findActiveSession(learnerId, lessonId);
      if (existing) return existing;
      const now = Date.now();
      const session: SessionRecord = {
        id: crypto.randomUUID(),
        learnerId,
        lessonId,
        status: 'active',
        currentStepId: firstStepId,
        startedAt: now,
        updatedAt: now,
      };
      await this.db.sessions.add(session);
      return session;
    });
  }

  private async ownedSession(learnerId: string, sessionId: string): Promise<SessionRecord> {
    const s = await this.db.sessions.get(sessionId);
    if (!s || s.learnerId !== learnerId) throw new Error('Session does not belong to this learner');
    return s;
  }

  async getStepProgress(learnerId: string, sessionId: string): Promise<Map<string, StepProgressRecord>> {
    await this.ownedSession(learnerId, sessionId);
    const rows = await this.db.stepProgress.where('[learnerId+sessionId]').equals([learnerId, sessionId]).toArray();
    return new Map(rows.map((r) => [r.stepId, r]));
  }

  /** Saves step state (e.g. a spelling draft) without recording an attempt. */
  async saveStepProgress(learnerId: string, sessionId: string, progress: StepProgress): Promise<void> {
    await this.db.transaction('rw', this.db.sessions, this.db.stepProgress, async () => {
      await this.ownedSession(learnerId, sessionId);
      await this.db.stepProgress.put({ ...progress, learnerId, sessionId, updatedAt: Date.now() });
    });
  }

  /**
   * Records an attempt and the resulting step state atomically, so an interrupted write
   * never leaves an attempt without its progress (or the reverse).
   */
  async recordAttempt(
    learnerId: string,
    sessionId: string,
    attempt: Omit<AttemptRecord, 'id' | 'learnerId' | 'sessionId' | 'timestamp' | 'independent'>,
    progress: StepProgress,
  ): Promise<AttemptRecord> {
    return this.db.transaction('rw', this.db.sessions, this.db.stepProgress, this.db.attempts, async () => {
      await this.ownedSession(learnerId, sessionId);
      const now = Date.now();
      const record: AttemptRecord = {
        ...attempt,
        id: crypto.randomUUID(),
        learnerId,
        sessionId,
        timestamp: now,
        independent: attempt.mode === 'assessment' && attempt.firstResponse && !attempt.assisted,
      };
      await this.db.attempts.add(record);
      await this.db.stepProgress.put({ ...progress, learnerId, sessionId, updatedAt: now });
      await this.db.sessions.update(sessionId, { updatedAt: now });
      return record;
    });
  }

  /** Moves the resume point. Completing the final step completes the session. */
  async moveToStep(learnerId: string, sessionId: string, stepId: string, completed = false): Promise<void> {
    await this.db.transaction('rw', this.db.sessions, async () => {
      await this.ownedSession(learnerId, sessionId);
      const now = Date.now();
      await this.db.sessions.update(sessionId, {
        currentStepId: stepId,
        updatedAt: now,
        ...(completed ? { status: 'completed' as const, completedAt: now } : {}),
      });
    });
  }

  async listAttempts(learnerId: string, sessionId?: string): Promise<AttemptRecord[]> {
    const rows = sessionId
      ? await this.db.attempts.where('[learnerId+sessionId]').equals([learnerId, sessionId]).toArray()
      : await this.db.attempts.where('learnerId').equals(learnerId).toArray();
    // Deterministic order even when attempts share a millisecond: time, then round, then attempt.
    return rows.sort((a, b) => a.timestamp - b.timestamp || a.round - b.round || a.attemptIndex - b.attemptIndex);
  }

  /**
   * Restores a backup made by exportLearner into the same learner, replacing that learner's
   * sessions, progress and attempts in one transaction. Validates everything before writing;
   * on any problem nothing is changed. Other learners are never touched.
   */
  async importLearner(learnerId: string, backup: unknown): Promise<{ sessions: number; attempts: number }> {
    const b = backup as Partial<LearnerBackup>;
    if (!b || b.format !== BACKUP_FORMAT || b.version !== 1) throw new BackupError('not-a-backup');
    if (!b.learner || b.learner.id !== learnerId) throw new BackupError('other-learner');
    const sessions = Array.isArray(b.sessions) ? b.sessions : null;
    const stepProgress = Array.isArray(b.stepProgress) ? b.stepProgress : null;
    const attempts = Array.isArray(b.attempts) ? b.attempts : null;
    if (!sessions || !stepProgress || !attempts) throw new BackupError('malformed');
    const sessionIds = new Set(sessions.map((x) => x.id));
    const str = (v: unknown) => typeof v === 'string' && v.length > 0;
    const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
    const bool = (v: unknown) => typeof v === 'boolean';
    const SKILLS = ['listening', 'gpc', 'decoding', 'spelling', 'sentences', 'phrases', 'replies', 'comprehension'];
    const ok =
      sessions.every(
        (x) =>
          x && x.learnerId === learnerId && str(x.id) && str(x.lessonId) && str(x.currentStepId) &&
          (x.status === 'active' || x.status === 'completed') && num(x.startedAt) && num(x.updatedAt),
      ) &&
      stepProgress.every(
        (x) =>
          x && x.learnerId === learnerId && sessionIds.has(x.sessionId) && str(x.stepId) && num(x.round) &&
          num(x.attemptsInRound) && num(x.firstTryCorrect) && num(x.roundsCompleted) && bool(x.done) &&
          bool(x.hintUsedInRound) && bool(x.revealedInRound),
      ) &&
      attempts.every(
        (x) =>
          x && x.learnerId === learnerId && sessionIds.has(x.sessionId) && str(x.id) && str(x.stepId) && str(x.lessonId) &&
          SKILLS.includes(x.skill) && (x.mode === 'practice' || x.mode === 'assessment') && bool(x.correct) &&
          bool(x.firstResponse) && bool(x.assisted) && num(x.attemptIndex) && num(x.round) && num(x.timestamp),
      );
    if (!ok) throw new BackupError('malformed');

    await this.db.transaction('rw', this.db.learners, this.db.sessions, this.db.stepProgress, this.db.attempts, async () => {
      if (!(await this.db.learners.get(learnerId))) throw new BackupError('unknown-learner');
      // Refuse IDs that already belong to another learner (would cross profiles).
      const clash =
        (await this.db.sessions.where('id').anyOf([...sessionIds]).filter((x) => x.learnerId !== learnerId).count()) +
        (await this.db.attempts.where('id').anyOf(attempts.map((a) => a.id)).filter((x) => x.learnerId !== learnerId).count());
      if (clash > 0) throw new BackupError('malformed');
      await this.db.attempts.where('learnerId').equals(learnerId).delete();
      await this.db.stepProgress.where('learnerId').equals(learnerId).delete();
      await this.db.sessions.where('learnerId').equals(learnerId).delete();
      await this.db.sessions.bulkAdd(sessions);
      await this.db.stepProgress.bulkAdd(stepProgress);
      // Never trust a stored "independent" flag: recompute it from the recorded facts.
      await this.db.attempts.bulkAdd(attempts.map((a) => ({ ...a, independent: isIndependent(a) })));
    });
    return { sessions: sessions.length, attempts: attempts.length };
  }

  /** Local backup of everything stored for one learner. */
  async exportLearner(learnerId: string) {
    const [learner, sessions, stepProgress, attempts] = await Promise.all([
      this.db.learners.get(learnerId),
      this.db.sessions.where('learnerId').equals(learnerId).toArray(),
      this.db.stepProgress.where('learnerId').equals(learnerId).toArray(),
      this.listAttempts(learnerId),
    ]);
    const backup: LearnerBackup = { format: BACKUP_FORMAT, version: 1, exportedAt: new Date().toISOString(), learner, sessions, stepProgress, attempts };
    return backup;
  }
}
