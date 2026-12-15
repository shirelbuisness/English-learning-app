import { describe, expect, it } from 'vitest';
import { expectedPath, isReleaseEligible, releaseBlockers, statusCounts, validateAssetMetadata } from './audioPolicy.ts';
import { audioAssets, mandatoryAudioIds, units } from './index.ts';
import type { AudioAsset } from './types.ts';

const base: AudioAsset = {
  id: 'word.map',
  path: '/audio/en-us/word-map.mp3',
  lang: 'en-US',
  voice: 'Speaker A',
  contentType: 'word',
  text: 'map',
  source: { kind: 'human-recording', speaker: 'Speaker A' },
  license: { name: 'CC0-1.0 (speaker release)', evidence: ['release form'] },
  review: { status: 'approved', reviewer: 'R', reviewedOn: '2026-11-24' },
};

describe('audio release policy', () => {
  it('accepts only approved, reviewed, licensed, non-placeholder speech', () => {
    expect(isReleaseEligible(base)).toBe(true);
    expect(isReleaseEligible({ ...base, review: { status: 'reviewed', reviewer: 'R', reviewedOn: 'd' } })).toBe(false);
    expect(isReleaseEligible({ ...base, review: { status: 'generated' } })).toBe(false);
    expect(isReleaseEligible({ ...base, license: undefined })).toBe(false);
    expect(isReleaseEligible({ ...base, license: { name: 'x', evidence: [] } })).toBe(false);
    expect(isReleaseEligible({ ...base, review: { status: 'approved' } })).toBe(false);
  });

  it('rejects inconsistent metadata (placeholder posing as speech, unstable path)', () => {
    const tone: AudioAsset = { ...base, voice: 'placeholder-tone', source: { kind: 'placeholder' }, license: undefined, review: { status: 'approved', reviewer: 'R', reviewedOn: 'd' } };
    expect(validateAssetMetadata(tone).join()).toMatch(/placeholder tone cannot have status approved/);
    expect(isReleaseEligible(tone)).toBe(false);
    expect(validateAssetMetadata({ ...base, path: '/audio/map.mp3' }).join()).toMatch(/path should be/);
    expect(expectedPath('letter-name.s')).toBe('/audio/en-us/letter-name-s.mp3');
  });
});

describe('real audio manifest', () => {
  it('has valid metadata for every asset', () => {
    expect(audioAssets.flatMap(validateAssetMetadata)).toEqual([]);
  });

  it('has no orphan assets: every clip is used by some unit, and every used clip exists', () => {
    const used = new Set(units.flatMap(mandatoryAudioIds));
    expect(audioAssets.map((a) => a.id).filter((id) => !used.has(id))).toEqual([]);
    expect([...used].filter((id) => !audioAssets.some((a) => a.id === id))).toEqual([]);
  });

  it('is not release-ready yet: no clip is approved speech (guards against premature approval)', () => {
    const counts = statusCounts(audioAssets);
    expect(counts.approved).toBe(0);
    expect(releaseBlockers(audioAssets)).toHaveLength(audioAssets.length);
  });
});
