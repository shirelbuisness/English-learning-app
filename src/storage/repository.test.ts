import { afterEach, describe, expect, it } from 'vitest';
import { applyAnswer, initialProgress } from '../domain/stepProgress.ts';
import { buildLessonPlan, type QuestionStep } from '../domain/lessonPlan.ts';
import { unit1 } from '../content/unit1.ts';
import { DEFAULT_LEARNERS, LearningDb } from './db.ts';
import { LearningRepository } from './repository.ts';

const plan = buildLessonPlan(unit1);
const step = plan.find((s) => s.id === 'unit-1.assess.listening.w.tap') as QuestionStep;
const first = plan[0]!.id;
let dbs: LearningDb[] = [];

function open(name: string) {
  const db = new LearningDb(name);
  dbs.push(db);
  return { db, repo: new LearningRepository(db) };
}

afterEach(async () => {
  for (const db of dbs) {
    db.close();
    await db.delete();
  }
  dbs = [];
});

async function answer(repo: LearningRepository, learnerId: string, sessionId: string, correct: boolean) {
  const progress = (await repo.getStepProgress(learnerId, sessionId)).get(step.id) ?? initialProgress(step.id);
  const { next, attempt } = applyAnswer(step, progress, correct);
  return repo.recordAttempt(
    learnerId,
    sessionId,
    { lessonId: unit1.id, stepId: step.id, itemId: 'w.tap', skill: step.skill, mode: step.mode, response: 'x', ...attempt },
    next,
  );
}

describe('learning repository', () => {
  it('seeds three learners with stable IDs', async () => {
    const { repo } = open('t-seed');
    expect((await repo.listLearners()).map((l) => l.id).sort()).toEqual(DEFAULT_LEARNERS.map((l) => l.id).sort());
  });

  it('isolates sessions, progress and attempts between all three learners', async () => {
    const { repo } = open('t-iso');
    const ids = DEFAULT_LEARNERS.map((l) => l.id);
    const sessions = await Promise.all(ids.map((id) => repo.startOrResume(id, unit1.id, first)));
    expect(new Set(sessions.map((s) => s.id)).size).toBe(3);

    await answer(repo, ids[0]!, sessions[0]!.id, false);
    await answer(repo, ids[0]!, sessions[0]!.id, true);
    await answer(repo, ids[1]!, sessions[1]!.id, true);

    expect(await repo.listAttempts(ids[0]!)).toHaveLength(2);
    expect(await repo.listAttempts(ids[1]!)).toHaveLength(1);
    expect(await repo.listAttempts(ids[2]!)).toHaveLength(0);
    expect((await repo.getStepProgress(ids[2]!, sessions[2]!.id)).size).toBe(0);

    // A learner can never read or write another learner's session.
    await expect(repo.getStepProgress(ids[1]!, sessions[0]!.id)).rejects.toThrow();
    await expect(answer(repo, ids[2]!, sessions[0]!.id, true)).rejects.toThrow();
    expect(await repo.listAttempts(ids[0]!)).toHaveLength(2);

    const exported = await repo.exportLearner(ids[0]!);
    expect(exported.attempts.every((a) => a.learnerId === ids[0])).toBe(true);
    expect(exported.sessions).toHaveLength(1);
  });

  it('records first independent response separately from the retry', async () => {
    const { repo } = open('t-attempts');
    const id = DEFAULT_LEARNERS[0]!.id;
    const s = await repo.startOrResume(id, unit1.id, first);
    await answer(repo, id, s.id, false);
    await answer(repo, id, s.id, true);
    const attempts = await repo.listAttempts(id, s.id);
    expect(attempts.map((a) => [a.firstResponse, a.assisted, a.independent, a.correct])).toEqual([
      [true, false, true, false],
      [false, true, false, true],
    ]);
  });

  it('persists across a reopen (browser restart) and resumes the same session at the saved step', async () => {
    const name = 't-persist';
    const a = open(name);
    const id = DEFAULT_LEARNERS[1]!.id;
    const s = await a.repo.startOrResume(id, unit1.id, first);
    await a.repo.moveToStep(id, s.id, step.id);
    await a.repo.saveStepProgress(id, s.id, { ...initialProgress('unit-1.spell.practice.w.sat'), draftTileIds: ['tile-0-g.s'] });
    a.db.close();

    const b = open(name);
    const resumed = await b.repo.startOrResume(id, unit1.id, first);
    expect(resumed.id).toBe(s.id);
    expect(resumed.currentStepId).toBe(step.id);
    const progress = await b.repo.getStepProgress(id, s.id);
    expect(progress.get('unit-1.spell.practice.w.sat')?.draftTileIds).toEqual(['tile-0-g.s']);
  });

  it('starts a new session only after the previous one is completed', async () => {
    const { repo } = open('t-complete');
    const id = DEFAULT_LEARNERS[2]!.id;
    const s1 = await repo.startOrResume(id, unit1.id, first);
    await repo.moveToStep(id, s1.id, 'unit-1.complete', true);
    expect(await repo.findActiveSession(id, unit1.id)).toBeUndefined();
    const s2 = await repo.startOrResume(id, unit1.id, first);
    expect(s2.id).not.toBe(s1.id);
    expect((await repo.latestSession(id, unit1.id))?.id).toBe(s2.id);
  });

  it('rolls back the attempt if the progress write fails', async () => {
    const { db, repo } = open('t-atomic');
    const id = DEFAULT_LEARNERS[0]!.id;
    const s = await repo.startOrResume(id, unit1.id, first);
    const bad = { ...initialProgress(step.id), stepId: undefined as unknown as string };
    await expect(
      repo.recordAttempt(id, s.id, { lessonId: unit1.id, stepId: step.id, itemId: 'w.tap', skill: 'listening', mode: 'assessment', response: 'x', round: 0, attemptIndex: 0, firstResponse: true, assisted: false, correct: true }, bad),
    ).rejects.toThrow();
    expect(await db.attempts.count()).toBe(0);
  });

  it('restores a learner backup exactly, and rejects foreign or malformed backups without changes', async () => {
    const { repo } = open('t-backup');
    const [a, b] = [DEFAULT_LEARNERS[0]!.id, DEFAULT_LEARNERS[1]!.id];
    const sa = await repo.startOrResume(a, unit1.id, first);
    await answer(repo, a, sa.id, false);
    await answer(repo, a, sa.id, true);
    const sb = await repo.startOrResume(b, unit1.id, first);
    await answer(repo, b, sb.id, true);
    const backup = JSON.parse(JSON.stringify(await repo.exportLearner(a)));

    // Learner A keeps working (on another step) after the backup, then restores it.
    const other = plan.find((x) => x.id === 'unit-1.assess.listening.w.mat') as QuestionStep;
    const { next, attempt } = applyAnswer(other, initialProgress(other.id), true);
    await repo.recordAttempt(a, sa.id, { lessonId: unit1.id, stepId: other.id, itemId: 'w.mat', skill: other.skill, mode: other.mode, response: 'w.mat', ...attempt }, next);
    expect(await repo.listAttempts(a)).toHaveLength(3);
    expect(await repo.importLearner(a, backup)).toEqual({ sessions: 1, attempts: 2 });
    expect(await repo.listAttempts(a)).toHaveLength(2);
    expect((await repo.getStepProgress(a, sa.id)).size).toBe(1);

    // Restoring into another profile, or a damaged file, is refused and changes nothing.
    await expect(repo.importLearner(b, backup)).rejects.toThrow(/other-learner/);
    await expect(repo.importLearner(a, { ...backup, attempts: [{ ...backup.attempts[0], learnerId: b }] })).rejects.toThrow(/malformed/);
    await expect(repo.importLearner(a, { hello: 'world' })).rejects.toThrow(/not-a-backup/);
    expect(await repo.listAttempts(a)).toHaveLength(2);
    expect(await repo.listAttempts(b)).toHaveLength(1);
  });

  it('recomputes "independent" on restore instead of trusting the file', async () => {
    const { repo } = open('t-forged');
    const id = DEFAULT_LEARNERS[0]!.id;
    const s = await repo.startOrResume(id, unit1.id, first);
    await answer(repo, id, s.id, false);
    await answer(repo, id, s.id, true);
    const backup = JSON.parse(JSON.stringify(await repo.exportLearner(id)));
    backup.attempts = backup.attempts.map((a: { independent: boolean }) => ({ ...a, independent: true }));
    await repo.importLearner(id, backup);
    expect((await repo.listAttempts(id)).map((a) => a.independent)).toEqual([true, false]);
    await expect(repo.importLearner(id, { ...backup, sessions: [{ ...backup.sessions[0], status: 'hacked' }] })).rejects.toThrow(/malformed/);
  });
});

