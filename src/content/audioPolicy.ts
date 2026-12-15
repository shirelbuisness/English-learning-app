import type { AudioAsset } from './types.ts';

/**
 * Audio release policy. Pure functions shared by the app, the tests and scripts/audio.mjs.
 * Only "approved" audio with licensing evidence may ship as speech.
 */

export const AUDIO_FORMAT = { codec: 'mp3', channels: 1, sampleRates: [22050, 24000, 44100, 48000], minSeconds: 0.05, maxSeconds: 4 } as const;

export function expectedPath(id: string): string {
  return `/audio/en-us/${id.replaceAll('.', '-')}.mp3`;
}

/** Problems with one manifest entry's metadata (independent of the file itself). */
export function validateAssetMetadata(a: AudioAsset): string[] {
  const p: string[] = [];
  if (a.path !== expectedPath(a.id)) p.push(`${a.id}: path should be ${expectedPath(a.id)}`);
  if (a.lang !== 'en-US') p.push(`${a.id}: lang must be en-US`);
  if (!a.text) p.push(`${a.id}: missing text`);
  if (a.contentType === 'phoneme' && !a.ipa) p.push(`${a.id}: phoneme clip needs ipa`);
  const placeholderSource = a.source?.kind === 'placeholder';
  if (!a.source) p.push(`${a.id}: missing source`);
  if (a.review.status === 'placeholder' && !placeholderSource) p.push(`${a.id}: status placeholder but source is ${a.source?.kind}`);
  if (a.review.status !== 'placeholder' && placeholderSource) p.push(`${a.id}: placeholder tone cannot have status ${a.review.status}`);
  if ((a.review.status === 'reviewed' || a.review.status === 'approved' || a.review.status === 'rejected') && (!a.review.reviewer || !a.review.reviewedOn)) {
    p.push(`${a.id}: ${a.review.status} requires reviewer and reviewedOn`);
  }
  if (a.review.status === 'approved' && !hasLicenseEvidence(a)) p.push(`${a.id}: approved requires license name and evidence`);
  return p;
}

export function hasLicenseEvidence(a: AudioAsset): boolean {
  return !!a.license?.name && (a.license.evidence?.length ?? 0) > 0;
}

/** True only for audio that may be presented to learners as approved speech in a release. */
export function isReleaseEligible(a: AudioAsset): boolean {
  return a.review.status === 'approved' && a.source.kind !== 'placeholder' && hasLicenseEvidence(a) && validateAssetMetadata(a).length === 0;
}

export function statusCounts(assets: AudioAsset[]): Record<AudioAsset['review']['status'], number> {
  const out = { placeholder: 0, generated: 0, reviewed: 0, approved: 0, rejected: 0 };
  for (const a of assets) out[a.review.status]++;
  return out;
}

/** Reasons a set of required assets cannot ship. Empty means release-ready audio. */
export function releaseBlockers(assets: AudioAsset[]): string[] {
  return assets.filter((a) => !isReleaseEligible(a)).map((a) => `${a.id}: ${a.review.status}${hasLicenseEvidence(a) ? '' : ', no license evidence'}`);
}
