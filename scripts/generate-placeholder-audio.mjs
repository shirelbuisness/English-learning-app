#!/usr/bin/env node
// Generates DEVELOPMENT PLACEHOLDER tones for audio-manifest entries whose review status is
// "placeholder". These are not speech and must never be marked approved.
// Files for entries with any other status are never touched, so reviewed recordings are safe.
// Requires ffmpeg on PATH. Usage: node scripts/generate-placeholder-audio.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'src/content/audio-manifest.json'), 'utf8'));

// Distinct pitch per first letter (a=1 … z=26) so placeholders are distinguishable by ear.
const letterIndex = (text) => Math.max(1, text.toLowerCase().charCodeAt(0) - 96);

const onlyMissing = process.argv.includes('--missing');
for (const asset of manifest.assets) {
  // Never touch real audio: only entries that are still placeholder tones.
  if (asset.review.status !== 'placeholder' || asset.source?.kind !== 'placeholder') continue;
  const out = join(root, 'public', asset.path);
  if (onlyMissing && existsSync(out)) continue;
  mkdirSync(dirname(out), { recursive: true });

  // Distinct, recognisable patterns: phoneme = 1 tone, letter name = 2 tones, word = 3 tones.
  const base = 260 + letterIndex(asset.text) * 22;
  const tones =
    asset.contentType === 'phoneme' ? [base] : asset.contentType === 'letter-name' ? [base, base] : [base, base * 1.25, base * 1.5];
  const inputs = tones.flatMap((f) => ['-f', 'lavfi', '-i', `sine=frequency=${Math.round(f)}:duration=0.22`]);
  const filter = `${tones.map((_, i) => `[${i}:a]afade=t=out:st=0.17:d=0.05[a${i}]`).join(';')};${tones
    .map((_, i) => `[a${i}]`)
    .join('')}concat=n=${tones.length}:v=0:a=1,volume=0.5[out]`;

  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y',
    ...inputs,
    '-filter_complex', filter,
    '-map', '[out]',
    '-ar', '24000', '-ac', '1', '-b:a', '32k',
    '-metadata', `comment=DEVELOPMENT PLACEHOLDER (not speech): ${asset.id}`,
    out,
  ]);
  console.log(`placeholder ${asset.id} -> public${asset.path}`);
}
