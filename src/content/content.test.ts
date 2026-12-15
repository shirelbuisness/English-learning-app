import { describe, expect, it } from 'vitest';
import { audioAssets, mandatoryAudioIds, unit1 } from './index.ts';

const APPROVED_WORDS = ['sat', 'tap', 'pat', 'sit', 'mat', 'map'];
const APPROVED_GPC: Record<string, string> = { s: '/s/', a: '/æ/', t: '/t/', p: '/p/', i: '/ɪ/', m: '/m/' };

const publicAudio = Object.keys(import.meta.glob('/public/audio/**/*.mp3')).map((p) => p.replace('/public', ''));

describe('unit 1 content', () => {
  it('contains exactly the approved graphemes and words', () => {
    expect(Object.fromEntries(unit1.graphemes.map((g) => [g.letter, g.ipa]))).toEqual(APPROVED_GPC);
    expect(unit1.words.map((w) => w.text).sort()).toEqual([...APPROVED_WORDS].sort());
  });

  it('spells every word from its graphemes', () => {
    for (const w of unit1.words) {
      const letters = w.graphemeIds.map((id) => unit1.graphemes.find((g) => g.id === id)?.letter).join('');
      expect(letters).toBe(w.text);
    }
  });

  it('has unique IDs and references only existing items', () => {
    const ids = [...unit1.graphemes.map((g) => g.id), ...unit1.words.map((w) => w.id)];
    expect(new Set(ids).size).toBe(ids.length);
    const all = new Set(ids);
    const refs = [
      ...unit1.graphemeGroups.flat(),
      ...unit1.spellingPracticeWordIds,
      ...Object.values(unit1.assessment).flat(),
    ];
    for (const r of refs) expect(all.has(r)).toBe(true);
  });

  it('uses the {w} placeholder for the English word in Hebrew explanations', () => {
    for (const w of unit1.words) {
      expect(w.hebrewExplanation).toContain('{w}');
      expect(w.hebrewExplanation.replaceAll('{w}', '')).not.toMatch(/[a-z]/);
    }
  });
});

describe('audio manifest', () => {
  it('defines every mandatory asset with a unique ID and a bundled file', () => {
    const ids = audioAssets.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of mandatoryAudioIds(unit1)) {
      const asset = audioAssets.find((a) => a.id === id);
      expect(asset, id).toBeDefined();
      expect(asset!.lang).toBe('en-US');
      expect(publicAudio, asset!.path).toContain(asset!.path);
    }
  });

  it('never marks a placeholder voice as approved', () => {
    for (const a of audioAssets) {
      if (a.voice === 'placeholder-tone') expect(a.review.status).toBe('placeholder');
    }
  });
});
