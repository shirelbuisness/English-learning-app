import { describe, expect, it } from 'vitest';
import { buildLessonPlan, findGateViolations, isQuestionStep } from '../domain/lessonPlan.ts';
import { isUnitUnlocked } from '../domain/progression.ts';
import { audioAssets, getGrapheme, lessonContext, mandatoryAudioIds, units } from './index.ts';

const publicAudio = new Set(Object.keys(import.meta.glob('/public/audio/**/*.mp3')).map((p) => p.replace('/public', '')));

describe('course-wide content rules (every unit)', () => {
  it('has unique grapheme, word and unit IDs across the course', () => {
    const ids = units.flatMap((u) => [u.id, ...u.graphemes.map((g) => g.id), ...u.words.map((w) => w.id), ...(u.phrases ?? []).map((p) => p.id)]);
    expect(new Set(ids).size).toBe(ids.length);
    const letters = units.flatMap((u) => u.graphemes.map((g) => g.letter));
    expect(new Set(letters).size).toBe(letters.length);
  });

  for (const unit of units) {
    describe(unit.id, () => {
      const ctx = lessonContext(unit);
      const plan = buildLessonPlan(unit, ctx);

      it('decodes and spells only words whose graphemes were already taught', () => {
        expect(findGateViolations(unit, plan, ctx)).toEqual([]);
      });

      it('never decodes or spells oral-only words', () => {
        const oral = new Set(unit.words.filter((w) => w.oralOnly).map((w) => w.id));
        for (const s of plan) {
          if (s.kind === 'decodeChoose' || s.kind === 'spell' || s.kind === 'blendDemo') expect(oral.has(s.wordId)).toBe(false);
        }
      });

      it('spells each decodable word from its graphemes and uses the {w} placeholder', () => {
        for (const w of unit.words) {
          if (!w.oralOnly && w.kind !== 'heart') expect(w.graphemeIds.map((id) => getGrapheme(id).letter).join('')).toBe(w.text);
          expect(w.hebrewExplanation).toContain('{w}');
          expect(w.hebrewExplanation.replaceAll('{w}', '')).not.toMatch(/[a-z]/i);
        }
        expect(unit.titleHe).not.toMatch(/[a-z]/i);
      });

      it('assesses all four skills with unit words only, and introduces every new grapheme', () => {
        const unitWords = new Set(unit.words.map((w) => w.id));
        for (const id of [...unit.assessment.listening, ...unit.assessment.decoding, ...unit.assessment.spelling]) {
          expect(unitWords.has(id)).toBe(true);
        }
        const assessed = new Set(plan.filter((s) => isQuestionStep(s) && s.mode === 'assessment').map((s) => (isQuestionStep(s) ? s.skill : '')));
        const expected = [
          ...(unit.graphemes.length ? ['listening', 'gpc', 'decoding', 'spelling'] : []),
          ...(unit.sentences?.length ? ['sentences'] : []),
          ...(unit.assessment.phrases?.length ? ['phrases'] : []),
          ...(unit.assessment.replies?.length ? ['replies'] : []),
          ...(unit.assessment.comprehension?.length ? ['comprehension'] : []),
        ];
        expect(assessed).toEqual(new Set(expected));
        const learned = plan.filter((s) => s.kind === 'learnGrapheme').map((s) => (s.kind === 'learnGrapheme' ? s.graphemeId : ''));
        expect(learned.sort()).toEqual(unit.graphemes.map((g) => g.id).sort());
      });

      it('reviews only material from earlier units', () => {
        for (const g of unit.review?.graphemeIds ?? []) expect(ctx.priorGraphemeIds).toContain(g);
        for (const w of unit.review?.wordIds ?? []) expect(ctx.priorWordIds).toContain(w);
        for (const p of unit.review?.phraseIds ?? []) expect(ctx.priorPhraseIds).toContain(p);
      });

      it('has a bundled en-US file for every mandatory audio clip and never marks placeholders approved', () => {
        for (const id of mandatoryAudioIds(unit)) {
          const asset = audioAssets.find((a) => a.id === id);
          expect(asset, id).toBeDefined();
          expect(asset!.lang).toBe('en-US');
          expect(publicAudio.has(asset!.path), asset!.path).toBe(true);
          if (asset!.voice === 'placeholder-tone') expect(asset!.review.status).toBe('placeholder');
        }
      });
    });
  }

  it('opens a unit only after its prerequisites are completed', () => {
    const [u1, u2] = units;
    expect(isUnitUnlocked(u1!, new Set())).toBe(true);
    expect(isUnitUnlocked(u2!, new Set())).toBe(false);
    expect(isUnitUnlocked(u2!, new Set([u1!.id]))).toBe(true);
  });
});
