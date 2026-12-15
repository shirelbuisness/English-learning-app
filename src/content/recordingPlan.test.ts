import { describe, expect, it } from 'vitest';
import { audioAssets } from './index.ts';
import { RECORDING_SECTIONS, parseSegments, planCoversCurriculum, planSection, speechIntervals, unitOf, usageOf } from './recordingPlan.ts';

const section = (id: string) => RECORDING_SECTIONS.find((s) => s.id === id)!;

/** Well-spaced synthetic segments with lengths that suit each item kind. */
function goodSegments(id: string) {
  let t = 0.5;
  return section(id).items.map((item) => {
    const len = item.kind === 'stop' ? 0.12 : item.kind === 'continuant' ? 1.0 : 0.5;
    const seg = { start: t, end: t + len };
    t += len + 2;
    return seg;
  });
}

describe('recording plan inventory', () => {
  it('covers every clip in Units 1–3 exactly once: 41 utterances → 42 clips', () => {
    expect(planCoversCurriculum()).toEqual([]);
    const items = RECORDING_SECTIONS.flatMap((s) => s.items);
    const ids = items.flatMap((i) => i.assetIds);
    expect(items).toHaveLength(41);
    expect(ids).toHaveLength(42);
    expect(new Set(ids).size).toBe(42);
    const unit13Ids = audioAssets.filter((a) => ['unit-1', 'unit-2', 'unit-3'].includes(unitOf(a.id) ?? '')).map((a) => a.id);
    expect(new Set(ids)).toEqual(new Set(unit13Ids));
    expect(RECORDING_SECTIONS.map((s) => s.items.length)).toEqual([11, 12, 18]);
  });

  it('shares one /k/ recording between c and k, and nothing else is shared', () => {
    const shared = RECORDING_SECTIONS.flatMap((s) => s.items).filter((i) => i.assetIds.length > 1);
    expect(shared.map((i) => i.assetIds)).toEqual([['phoneme.k', 'phoneme.c']]);
  });

  it('knows which unit first needs each clip and how it is used', () => {
    expect(unitOf('phoneme.s')).toBe('unit-1');
    expect(unitOf('word.gap')).toBe('unit-3');
    const map = audioAssets.find((a) => a.id === 'word.map')!;
    expect(usageOf(map)).toMatch(/unit intro demo/);
    const s = audioAssets.find((a) => a.id === 'phoneme.s')!;
    expect(usageOf(s)).toMatch(/blending demo/);
    expect(audioAssets.filter((a) => unitOf(a.id) === 'unit-1')).toHaveLength(18);
  });
});

describe('splitting a section recording', () => {
  it('maps clips to asset IDs in script order when the count matches', () => {
    const plan = planSection(section('sounds'), goodSegments('sounds'));
    expect(plan.ok).toBe(true);
    expect(plan.warnings).toEqual([]);
    expect(plan.assignments.map((a) => a.item.assetIds[0])).toEqual([
      'phoneme.s', 'phoneme.m', 'phoneme.n', 'phoneme.a', 'phoneme.i', 'phoneme.o',
      'phoneme.t', 'phoneme.p', 'phoneme.k', 'phoneme.d', 'phoneme.g',
    ]);
  });

  it('refuses to import when the number of clips does not match', () => {
    const segs = goodSegments('words');
    for (const bad of [segs.slice(1), [...segs, { start: 999, end: 999.5 }]]) {
      const plan = planSection(section('words'), bad);
      expect(plan.ok).toBe(false);
      expect(plan.assignments).toEqual([]);
      expect(plan.error).toMatch(/expected 18/);
    }
  });

  it('flags uncertain boundaries and suspicious lengths instead of accepting them silently', () => {
    const segs = goodSegments('names');
    segs[3] = { start: segs[2]!.end + 0.3, end: segs[2]!.end + 0.8 }; // too close to the previous clip
    segs[7] = { start: segs[7]!.start, end: segs[7]!.start + 3.2 }; // two names merged?
    const plan = planSection(section('names'), segs);
    expect(plan.ok).toBe(true);
    expect(plan.warnings.join('\n')).toMatch(/letter-name.p .*boundary uncertain/);
    expect(plan.warnings.join('\n')).toMatch(/letter-name.o .*too long/);
  });

  it('flags a stop consonant that is long enough to contain an added vowel', () => {
    const segs = goodSegments('sounds');
    segs[6] = { start: segs[6]!.start, end: segs[6]!.start + 0.9 }; // "tuh"
    expect(planSection(section('sounds'), segs).warnings.join()).toMatch(/phoneme.t .*too long/);
  });

  it('derives speech intervals from detected silences', () => {
    const speech = speechIntervals([{ start: 0, end: 0.5 }, { start: 1.5, end: 3.5 }, { start: 3.51, end: 5.0 }], 6);
    expect(speech).toEqual([{ start: 0.5, end: 1.5 }, { start: 5, end: 6 }]); // 0.01 s blip dropped
  });

  it('accepts manual boundaries and rejects malformed ones', () => {
    expect(parseSegments('0.4-1.35, 3.1-3.42')).toEqual([{ start: 0.4, end: 1.35 }, { start: 3.1, end: 3.42 }]);
    expect(() => parseSegments('2-1')).toThrow(/ends before/);
    expect(() => parseSegments('1-2,1.5-3')).toThrow(/overlap/);
    expect(() => parseSegments('abc')).toThrow(/Bad segment/);
  });
});
