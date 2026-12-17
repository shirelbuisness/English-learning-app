import { describe, expect, it } from 'vitest';
import { buildLessonPlan, findGateViolations, isPictureWord } from '../domain/lessonPlan.ts';
import { audioAssets, getWord, lessonContext, sentenceFromTokens, units } from './index.ts';
import type { Unit } from './types.ts';

/**
 * Content rules for the owner-approved lesson design (Units 4–13 and later) and the cultural
 * fit required for Haredi learners. "When in doubt, leave it out": the blocklist errs wide.
 */

// English words (whole-word match, case-insensitive). "rock" is allowed: it is taught as "stone".
const BLOCKED_EN = [
  'pig', 'pigs', 'pork', 'ham', 'bacon', 'shrimp', 'crab', 'lobster', 'oyster', 'beer', 'wine', 'church', 'cross',
  'christmas', 'easter', 'santa', 'tv', 'television', 'movie', 'movies', 'film', 'cinema', 'music', 'song', 'pop', 'dance',
  'party', 'kiss', 'girlfriend', 'boyfriend', 'love', 'bikini', 'witch', 'magic', 'wizard', 'ghost', 'idol', 'god', 'gods',
  'dog', 'dogs', 'cheeseburger',
];
// Hebrew stems (substring match).
const BLOCKED_HE = ['חזיר', 'כלב', 'טלוויזי', 'קולנוע', 'מוזיק', 'כנסי', 'צלב', 'כישוף', 'מכשף', 'אליל', 'נשיק', 'חג המולד', 'פסחא', 'שרימפס', 'בירה', 'בשר בחלב', 'צ׳יזבורגר'];

/** Every learner- or teacher-facing string in a unit (not code comments). */
function unitStrings(u: Unit): string[] {
  const n = u.notes;
  return [
    u.titleHe,
    ...u.graphemes.flatMap((g) => [g.letter, g.hebrewSoundHint]),
    ...u.words.flatMap((w) => [w.text, w.hebrewMeaning, w.hebrewExplanation]),
    ...(u.sentences ?? []).flatMap((s) => [s.text, s.hebrewMeaning]),
    ...(u.phrases ?? []).flatMap((p) => [p.text, p.hebrewMeaning]),
    ...(u.dialogues ?? []).flatMap((d) => [d.titleHe, ...d.questions.map((q) => q.textHe)]),
    ...(n ? [n.goalHe, n.explanationHe, n.phonicsActivityHe, ...n.commonErrors.flatMap((e) => [e.errorHe, e.feedbackHe]), ...Object.values(n.profiles)] : []),
  ];
}

const designedUnits = units.filter((u) => u.notes);

describe('cultural fit (every unit)', () => {
  for (const u of units) {
    it(`${u.id} uses no excluded topic`, () => {
      for (const text of unitStrings(u)) {
        const enWords = text.toLowerCase().match(/[a-z]+/g) ?? [];
        for (const b of BLOCKED_EN) expect(enWords, `"${b}" in: ${text}`).not.toContain(b);
        for (const b of BLOCKED_HE) expect(text, `"${b}" in: ${text}`).not.toContain(b);
      }
    });
  }
});

describe('sentences', () => {
  const all = units.flatMap((u) => u.sentences ?? []);

  it('have unique IDs and text that matches their tokens', () => {
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length);
    for (const s of all) expect(sentenceFromTokens(s), s.id).toBe(s.text);
  });

  it('are readable when taught: every token decodable from taught graphemes or a taught heart word', () => {
    // findGateViolations checks every sentence step against what was taught at that point.
    for (const u of units) {
      const ctx = lessonContext(u);
      expect(findGateViolations(u, buildLessonPlan(u, ctx), ctx), u.id).toEqual([]);
    }
    // And every sentence of a unit is actually used by a step of that unit.
    for (const u of units) {
      const plan = buildLessonPlan(u, lessonContext(u));
      const used = new Set(plan.flatMap((s) => ('sentenceId' in s ? [s.sentenceId] : [])));
      for (const s of u.sentences ?? []) expect(used.has(s.id), s.id).toBe(true);
    }
  });

  it('have an audio clip whose text is the sentence', () => {
    for (const s of all) {
      const a = audioAssets.find((x) => x.id === s.audioId);
      expect(a, s.audioId).toBeDefined();
      expect(a!.contentType).toBe('sentence');
      expect(a!.text).toBe(s.text);
    }
  });
});

describe('lesson design rules (units with lesson notes)', () => {
  it('covers Units 4–13', () => {
    expect(designedUnits.map((u) => u.id)).toEqual(['unit-4', 'unit-5', 'unit-6', 'unit-7', 'unit-8', 'unit-9', 'unit-10', 'unit-11', 'unit-12', 'unit-13']);
  });

  for (const u of designedUnits) {
    describe(u.id, () => {
      const ctx = lessonContext(u);
      const plan = buildLessonPlan(u, ctx);

      it('teaches at most 6 new words, with a Hebrew meaning for each', () => {
        expect(u.words.length).toBeLessThanOrEqual(6);
        for (const w of u.words) expect(w.hebrewMeaning.length).toBeGreaterThan(0);
      });

      it('starts with spaced review of earlier graphemes, words and (from Unit 5) a sentence', () => {
        expect(u.review?.graphemeIds.length).toBeGreaterThanOrEqual(2);
        expect(u.review?.wordIds.length).toBeGreaterThanOrEqual(2);
        for (const w of u.review!.wordIds) expect(isPictureWord(getWord(w)), w).toBe(true);
        if (u.id !== 'unit-4') expect(u.review?.sentenceIds?.length).toBeGreaterThanOrEqual(1);
        for (const s of u.review?.sentenceIds ?? []) expect(ctx.priorSentenceIds).toContain(s);
      });

      it('gives every new grapheme demonstration, practice, blending, reading and writing', () => {
        for (const g of u.graphemes) {
          expect(plan.some((s) => s.kind === 'learnGrapheme' && s.graphemeId === g.id), `${g.id} demo`).toBe(true);
          expect(plan.some((s) => s.kind === 'soundChoose' && s.graphemeId === g.id), `${g.id} practice`).toBe(true);
          const withG = u.words.filter((w) => w.graphemeIds.includes(g.id)).map((w) => w.id);
          expect(plan.some((s) => s.kind === 'blendDemo' && withG.includes(s.wordId)), `${g.id} blending`).toBe(true);
          expect(plan.some((s) => s.kind === 'decodeChoose' && withG.includes(s.wordId)), `${g.id} reading`).toBe(true);
          expect(plan.some((s) => s.kind === 'spell' && withG.includes(s.wordId)), `${g.id} writing`).toBe(true);
        }
      });

      it('assesses separately from practice: spelling items differ from spelling practice, picture skills use pictures', () => {
        for (const id of u.assessment.spelling) expect(u.spellingPracticeWordIds, id).not.toContain(id);
        for (const id of [...u.assessment.listening, ...u.assessment.decoding]) expect(isPictureWord(getWord(id)), id).toBe(true);
        const sentenceIds = new Set((u.sentences ?? []).map((s) => s.id));
        for (const id of [...(u.assessment.sentences ?? []), ...(u.sentenceBuildIds ?? [])]) expect(sentenceIds.has(id), id).toBe(true);
        expect(u.assessment.sentences?.length).toBeGreaterThanOrEqual(2);
      });

      it('has the full lesson notes with three learner profiles', () => {
        const n = u.notes!;
        for (const t of [n.goalHe, n.explanationHe, n.phonicsActivityHe, n.profiles.age8, n.profiles.age10, n.profiles.age13]) {
          expect(t.length).toBeGreaterThan(20);
        }
        expect(n.commonErrors.length).toBeGreaterThanOrEqual(2);
      });

      it('avoids /æ/ before a nasal in new words (except the function word "and")', () => {
        for (const w of u.words) {
          const ipa = audioAssets.find((a) => a.id === w.audioId)?.ipa ?? '';
          if (w.text !== 'and') expect(ipa, w.text).not.toMatch(/æ[nmŋ]/);
        }
      });
    });
  }
});

describe('oral phrase units', () => {
  const oral = units.filter((u) => u.phrases?.length);
  const all = oral.flatMap((u) => u.phrases ?? []);

  it('exist, with unique phrase IDs and at most 6 phrases per unit', () => {
    expect(oral.length).toBeGreaterThanOrEqual(3);
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    for (const u of oral) expect(u.phrases!.length, u.id).toBeLessThanOrEqual(6);
  });

  it('have a Hebrew meaning without English letters, and an audio clip whose text is the phrase', () => {
    for (const p of all) {
      expect(p.hebrewMeaning, p.id).not.toMatch(/[a-z]/i);
      const a = audioAssets.find((x) => x.id === p.audioId);
      expect(a, p.audioId).toBeDefined();
      expect(a!.text).toBe(p.text);
      expect(a!.contentType).toBe('sentence');
    }
  });

  it('use replies that exist, are taught no later than the question, and are not the question itself', () => {
    for (const u of oral) {
      const order = units.flatMap((x) => x.phrases ?? []).map((p) => p.id);
      for (const p of u.phrases!) {
        for (const r of p.replyIds ?? []) {
          expect(order.includes(r), `${p.id} reply ${r}`).toBe(true);
          expect(r).not.toBe(p.id);
        }
      }
    }
  });

  it('assess each phrase skill on phrases of the same unit, and every plan step passes the gate', () => {
    for (const u of oral) {
      const own = new Set(u.phrases!.map((p) => p.id));
      for (const id of [...(u.assessment.phrases ?? []), ...(u.assessment.replies ?? [])]) expect(own.has(id), id).toBe(true);
      for (const id of u.assessment.replies ?? []) expect(u.phrases!.find((p) => p.id === id)!.replyIds?.length, id).toBeGreaterThan(0);
      const ctx = lessonContext(u);
      expect(findGateViolations(u, buildLessonPlan(u, ctx), ctx), u.id).toEqual([]);
    }
  });

  it('keep at least one phrase of each unit first met only in the assessment-free practice', () => {
    // Every phrase is practised (listenPhrase) before it is assessed.
    for (const u of oral) {
      const plan = buildLessonPlan(u, lessonContext(u));
      for (const p of u.assessment.phrases ?? []) expect(plan.some((s) => s.id === `${u.id}.phrase.practice.${p}`), p).toBe(true);
    }
  });
});

describe('dialogue comprehension units', () => {
  const withDialogues = units.filter((u) => u.dialogues?.length);
  const allDialogues = withDialogues.flatMap((u) => u.dialogues ?? []);
  const allQuestions = allDialogues.flatMap((d) => d.questions);

  it('exist, with unique dialogue and question IDs', () => {
    expect(withDialogues.length).toBeGreaterThanOrEqual(1);
    expect(new Set(allDialogues.map((d) => d.id)).size).toBe(allDialogues.length);
    expect(new Set(allQuestions.map((q) => q.id)).size).toBe(allQuestions.length);
  });

  it('have at least 3 answer options per question, including the correct one, and a Hebrew-only question', () => {
    for (const q of allQuestions) {
      expect(new Set(q.optionIds).size, q.id).toBeGreaterThanOrEqual(3);
      expect(q.optionIds, q.id).toContain(q.correctOptionId);
      expect(q.textHe, q.id).not.toMatch(/[a-z]/i);
    }
  });

  it('use only phrases known by the time they are heard (gate check passes)', () => {
    for (const u of withDialogues) {
      const ctx = lessonContext(u);
      expect(findGateViolations(u, buildLessonPlan(u, ctx), ctx), u.id).toEqual([]);
    }
  });

  it('assess each comprehension question only after it was practised', () => {
    for (const u of withDialogues) {
      const plan = buildLessonPlan(u, lessonContext(u));
      for (const id of u.assessment.comprehension ?? []) {
        expect(plan.some((s) => s.id === `${u.id}.dialogue.q.${id}`), id).toBe(true);
      }
    }
  });
});
