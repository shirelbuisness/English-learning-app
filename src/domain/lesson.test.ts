import { describe, expect, it } from 'vitest';
import { unit1 } from '../content/unit1.ts';
import { buildLessonPlan, findGateViolations, isQuestionStep, type QuestionStep, type Step } from './lessonPlan.ts';
import { buildQuestion, questionSeed, type SpellQuestion } from './questions.ts';
import { applyAnswer, initialProgress, isIndependent, markHintUsed } from './stepProgress.ts';
import { createTileState, isSpellingCorrect, spelledText, tileReducer } from './tiles.ts';
import { summarizeEvidence } from './evidence.ts';

const plan = buildLessonPlan(unit1);
const byId = (id: string) => plan.find((s) => s.id === id) as Step;
const q = (id: string) => byId(id) as QuestionStep;

describe('lesson plan', () => {
  it('has unique, content-derived step IDs', () => {
    const ids = plan.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('unit-1.decode.practice.w.sat');
  });

  it('introduces all six graphemes and every word meaning before decoding it', () => {
    const learned = plan.filter((s) => s.kind === 'learnGrapheme').map((s) => (s as { graphemeId: string }).graphemeId);
    expect(learned).toEqual(['g.s', 'g.a', 'g.t', 'g.p', 'g.i', 'g.m']);
    for (const w of unit1.words) {
      const meaning = plan.findIndex((s) => s.id === `unit-1.learn-word.${w.id}`);
      const decode = plan.findIndex((s) => s.id === `unit-1.decode.practice.${w.id}`);
      expect(meaning).toBeGreaterThanOrEqual(0);
      expect(decode).toBeGreaterThan(meaning);
    }
  });

  it('only decodes or spells a word after all its graphemes are taught', () => {
    expect(findGateViolations(unit1, plan)).toEqual([]);
    // "sat" becomes decodable right after t; "map" only after m.
    const order = plan.map((s) => s.id);
    expect(order.indexOf('unit-1.blend.w.sat')).toBeGreaterThan(order.indexOf('unit-1.learn-grapheme.g.t'));
    expect(order.indexOf('unit-1.blend.w.sat')).toBeLessThan(order.indexOf('unit-1.learn-grapheme.g.p'));
    expect(order.indexOf('unit-1.blend.w.map')).toBeGreaterThan(order.indexOf('unit-1.learn-grapheme.g.m'));
  });

  it('detects a gate violation when a word is placed too early', () => {
    const broken: Step[] = [{ id: 'x', kind: 'blendDemo', wordId: 'w.map' }, ...plan];
    expect(findGateViolations(unit1, broken)).toContain('x: word not decodable yet');
  });

  it('covers all four skills in the assessment, after all practice', () => {
    const assess = plan.filter((s) => isQuestionStep(s) && s.mode === 'assessment') as QuestionStep[];
    expect(new Set(assess.map((s) => s.skill))).toEqual(new Set(['listening', 'gpc', 'decoding', 'spelling']));
    const firstAssess = plan.findIndex((s) => isQuestionStep(s) && s.mode === 'assessment');
    const lastPractice = plan.map((s) => isQuestionStep(s) && s.mode === 'practice').lastIndexOf(true);
    expect(firstAssess).toBeGreaterThan(lastPractice);
  });
});

describe('questions', () => {
  it('are identical for the same seed (stable across reloads)', () => {
    const step = q('unit-1.assess.gpc.g.p');
    const a = buildQuestion(step, questionSeed('s1', step.id, 0));
    const b = buildQuestion(step, questionSeed('s1', step.id, 0));
    expect(a).toEqual(b);
  });

  it('vary across rounds and sessions, and only use the allowed pool', () => {
    const step = q('unit-1.assess.gpc.g.p');
    const orders = new Set<string>();
    for (let r = 0; r < 20; r++) {
      const qq = buildQuestion(step, questionSeed(`s${r}`, step.id, r));
      if (qq.type !== 'choice') throw new Error('expected choice');
      expect(qq.options).toContain('g.p');
      expect(qq.options).toHaveLength(4);
      for (const o of qq.options) expect(step.kind === 'soundChoose' && step.optionPool).toContain(o);
      orders.add(qq.options.join(','));
    }
    expect(orders.size).toBeGreaterThan(3);
  });

  it('spelling tiles contain the word letters plus taught distractors, all with unique IDs', () => {
    const step = q('unit-1.spell.practice.w.sat');
    const sq = buildQuestion(step, 'seed') as SpellQuestion;
    expect(sq.tiles).toHaveLength(5);
    expect(new Set(sq.tiles.map((t) => t.id)).size).toBe(5);
    expect(sq.answerTileIds.map((id) => sq.tiles.find((t) => t.id === id)?.letter).join('')).toBe('sat');
    const taught = new Set(unit1.graphemes.map((g) => g.id));
    for (const t of sq.tiles) expect(taught.has(t.graphemeId)).toBe(true);
  });
});

describe('tiles', () => {
  const sq = buildQuestion(q('unit-1.spell.practice.w.map'), 'seed') as SpellQuestion;
  const tileFor = (letter: string) => sq.tiles.find((t) => t.letter === letter)!.id;

  it('selects by identity, ignores double selection, removes and clears', () => {
    let s = createTileState(sq.tiles);
    s = tileReducer(s, { type: 'select', tileId: tileFor('m') });
    s = tileReducer(s, { type: 'select', tileId: tileFor('m') });
    s = tileReducer(s, { type: 'select', tileId: tileFor('p') });
    expect(spelledText(s)).toBe('mp');
    s = tileReducer(s, { type: 'remove', tileId: tileFor('p') });
    s = tileReducer(s, { type: 'select', tileId: tileFor('a') });
    s = tileReducer(s, { type: 'select', tileId: tileFor('p') });
    expect(spelledText(s)).toBe('map');
    expect(isSpellingCorrect(s, 'map')).toBe(true);
    s = tileReducer(s, { type: 'removeLast' });
    expect(spelledText(s)).toBe('ma');
    expect(tileReducer(s, { type: 'clear' }).selected).toEqual([]);
  });

  it('restores a saved draft and drops unknown or duplicate IDs', () => {
    const s = createTileState(sq.tiles, [tileFor('m'), 'bogus', tileFor('m'), tileFor('a')]);
    expect(spelledText(s)).toBe('ma');
  });
});

describe('attempt classification', () => {
  const assess = q('unit-1.assess.listening.w.tap');
  const practice = q('unit-1.sound.practice.g.t');

  it('counts only an unassisted first assessment response as independent', () => {
    const first = applyAnswer(assess, initialProgress(assess.id), false);
    expect(first.attempt).toMatchObject({ firstResponse: true, assisted: false, correct: false });
    expect(isIndependent({ mode: 'assessment', ...first.attempt })).toBe(true);
    const retry = applyAnswer(assess, first.next, true);
    expect(retry.attempt).toMatchObject({ firstResponse: false, assisted: true, correct: true });
    expect(isIndependent({ mode: 'assessment', ...retry.attempt })).toBe(false);
    expect(retry.next.done).toBe(true);
  });

  it('marks hinted practice as assisted and ignores hints in assessment', () => {
    const hinted = markHintUsed(practice, initialProgress(practice.id));
    expect(applyAnswer(practice, hinted, true).attempt.assisted).toBe(true);
    const noHint = markHintUsed(assess, initialProgress(assess.id));
    expect(noHint.hintUsedInRound).toBe(false);
  });

  it('reveals the answer after repeated errors and treats later answers as assisted', () => {
    let p = initialProgress(practice.id);
    p = applyAnswer(practice, p, false).next;
    expect(p.revealedInRound).toBe(false);
    p = applyAnswer(practice, p, false).next;
    expect(p.revealedInRound).toBe(true);
  });

  it('ends sound practice after two first-try successes, or after the round limit', () => {
    let p = initialProgress(practice.id);
    p = applyAnswer(practice, p, true).next;
    expect(p.done).toBe(false);
    p = applyAnswer(practice, p, true).next;
    expect(p.done).toBe(true);

    let s = initialProgress(practice.id);
    for (let r = 0; r < practice.maxRounds; r++) {
      s = applyAnswer(practice, s, false).next;
      s = applyAnswer(practice, s, true).next;
    }
    expect(s.done).toBe(true);
    expect(s.firstTryCorrect).toBe(0);
  });
});

describe('evidence summary', () => {
  it('keeps skills separate and counts independent first responses only', () => {
    const e = summarizeEvidence([
      { stepId: 'a', skill: 'listening', mode: 'assessment', correct: true, firstResponse: true, assisted: false },
      { stepId: 'b', skill: 'listening', mode: 'assessment', correct: false, firstResponse: true, assisted: false },
      { stepId: 'b', skill: 'listening', mode: 'assessment', correct: true, firstResponse: false, assisted: true },
      { stepId: 'c', skill: 'spelling', mode: 'practice', correct: true, firstResponse: true, assisted: true },
    ]);
    expect(e.listening).toEqual({ assessedItems: 2, independentCorrect: 1, practiceAttempts: 0, practiceCorrect: 0 });
    expect(e.spelling.practiceCorrect).toBe(1);
    expect(e.gpc.assessedItems).toBe(0);
    expect(Object.keys(e)).toEqual(['listening', 'gpc', 'decoding', 'spelling', 'sentences', 'phrases', 'replies', 'comprehension']);
  });
});

describe('letters that share a sound (c and k for /k/)', () => {
  it('never offers the other same-sound letter as a wrong option or as a spelling distractor', async () => {
    const { units, lessonContext, getGrapheme } = await import('../content/index.ts');
    for (const unit of units) {
      const unitPlan = buildLessonPlan(unit, lessonContext(unit));
      for (const step of unitPlan) {
        if (!isQuestionStep(step)) continue;
        for (let r = 0; r < 25; r++) {
          const question = buildQuestion(step, questionSeed(`s${r}`, step.id, r));
          if (step.kind === 'soundChoose' && question.type === 'choice') {
            const ipa = getGrapheme(step.graphemeId).ipa;
            const sameSound = question.options.filter((o) => getGrapheme(o).ipa === ipa);
            expect(sameSound, step.id).toEqual([step.graphemeId]);
          }
          if (question.type === 'spell' && step.kind === 'spell') {
            const answerIds = new Set(question.answerTileIds);
            const wordSounds = new Set(question.tiles.filter((t) => answerIds.has(t.id)).map((t) => getGrapheme(t.graphemeId).ipa));
            for (const t of question.tiles.filter((x) => !answerIds.has(x.id))) {
              expect(wordSounds.has(getGrapheme(t.graphemeId).ipa), `${step.id} distractor ${t.letter}`).toBe(false);
            }
          }
        }
      }
    }
  });
});

describe('finished steps', () => {
  it('refuse further attempts, so a reload cannot add a second "first response"', () => {
    const step = plan.find((s) => s.id === 'unit-1.assess.listening.w.tap') as QuestionStep;
    const done = applyAnswer(step, initialProgress(step.id), true).next;
    expect(done.done).toBe(true);
    expect(() => applyAnswer(step, done, true)).toThrow(/already done/);
  });
});

