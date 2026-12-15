import { getGrapheme, getWord, units } from './index.ts';
import type { AudioAsset } from './types.ts';

/**
 * Human recording plan for all clips in Units 1–3: three section recordings, items in a fixed
 * order, one utterance per item. Pure data + pure functions (used by scripts/audio.mjs and tests).
 */

export type ItemKind = 'continuant' | 'vowel' | 'stop' | 'name' | 'word';
export type SectionId = 'sounds' | 'names' | 'words';

export interface RecordingItem {
  /** What to say (shown in the script). */
  say: string;
  /** Asset IDs this one utterance fills (c and k share one /k/ recording). */
  assetIds: string[];
  kind: ItemKind;
  guidance: string;
}

export interface RecordingSection {
  id: SectionId;
  /** Base file name the speaker saves (any phone audio extension). */
  fileBase: string;
  title: string;
  items: RecordingItem[];
}

/** Acceptable clip lengths per kind (seconds), used to flag suspicious splits. */
export const DURATION_WINDOW: Record<ItemKind, [number, number]> = {
  continuant: [0.35, 2.5],
  vowel: [0.15, 1.5],
  stop: [0.02, 0.6],
  name: [0.2, 1.6],
  word: [0.25, 1.8],
};

const sound = (letter: string, kind: ItemKind, say: string, guidance: string, extra: string[] = []): RecordingItem => ({
  say,
  assetIds: [`phoneme.${letter}`, ...extra],
  kind,
  guidance,
});

export const RECORDING_SECTIONS: RecordingSection[] = [
  {
    id: 'sounds',
    fileBase: '1-sounds',
    title: 'Sounds (say only the sound — never the letter name)',
    items: [
      sound('s', 'continuant', 'sss  /s/', 'Hiss steadily for about 1 second, like a snake. No vowel before or after.'),
      sound('m', 'continuant', 'mmm  /m/', 'Lips closed, hum steadily for about 1 second.'),
      sound('n', 'continuant', 'nnn  /n/', 'Tongue behind the top teeth, hum through the nose for about 1 second.'),
      sound('a', 'vowel', '/æ/ — the vowel in "cat"', 'Say "cat" in your head, then say only its vowel, about half a second. Mouth wide; not "eh", not "ah".'),
      sound('i', 'vowel', '/ɪ/ — the vowel in "sit"', 'Only the short vowel of "sit", about half a second. Not "ee" as in "seat".'),
      sound('o', 'vowel', '/ɑ/ — the vowel in "pot"', 'Open "ah" as in American "pot", about half a second. Lips NOT rounded; not "oh".'),
      sound('t', 'stop', '/t/', 'One short puff: tongue tip taps behind the teeth and releases air. NO "uh" after it.'),
      sound('p', 'stop', '/p/', 'One short puff from the lips. NO "uh" after it.'),
      sound('k', 'stop', '/k/', 'One short puff from the back of the tongue. NO "uh". (This one recording is used for both c and k.)', ['phoneme.c']),
      sound('d', 'stop', '/d/', 'Very short, like the very start of "dig" with the vowel cut off. NO "uh" after it.'),
      sound('g', 'stop', '/ɡ/ — hard g', 'Very short, like the very start of "gap" with the vowel cut off. Hard g, not "j". NO "uh".'),
    ],
  },
  {
    id: 'names',
    fileBase: '2-letter-names',
    title: 'Letter names',
    items: (
      [
        ['s', 'ess'],
        ['a', 'ay'],
        ['t', 'tee'],
        ['p', 'pee'],
        ['i', 'eye'],
        ['m', 'em'],
        ['n', 'en'],
        ['o', 'oh'],
        ['d', 'dee'],
        ['c', 'see'],
        ['g', 'gee'],
        ['k', 'kay'],
      ] as const
    ).map(([letter, name]) => ({
      say: name,
      assetIds: [`letter-name.${letter}`],
      kind: 'name' as const,
      guidance: `The name of the letter "${letter}", as when spelling a word aloud. Calm, about half a second.`,
    })),
  },
  {
    id: 'words',
    fileBase: '3-words',
    title: 'Words',
    items: ['map', 'mat', 'sit', 'sat', 'tap', 'pat', 'nap', 'pin', 'pot', 'mop', 'dot', 'sad', 'cat', 'cap', 'gap', 'dig', 'kid', 'kit'].map((w) => ({
      say: w,
      assetIds: [`word.${w}`],
      kind: 'word' as const,
      guidance:
        w === 'sad' || w === 'kid' || w === 'dig'
          ? 'Clear, calm, the final consonant fully audible (sad ≠ sat, kid ≠ kit).'
          : w === 'pot' || w === 'mop' || w === 'dot'
            ? 'Open American "ah" vowel; lips not rounded. Final consonant audible.'
            : 'Clear, calm, natural single word; final consonant audible.',
    })),
  },
];

export interface Interval {
  start: number;
  end: number;
}

/** Speech intervals = the parts of [0, duration] that are not silence. Very short blips are dropped. */
export function speechIntervals(silences: Interval[], duration: number, minSpeech = 0.02): Interval[] {
  const sorted = [...silences].sort((a, b) => a.start - b.start);
  const out: Interval[] = [];
  let cursor = 0;
  for (const s of sorted) {
    if (s.start > cursor) out.push({ start: cursor, end: s.start });
    cursor = Math.max(cursor, s.end);
  }
  if (duration > cursor) out.push({ start: cursor, end: duration });
  return out.filter((i) => i.end - i.start >= minSpeech);
}

/** Parses manual boundaries "0.40-1.35,3.10-3.42,…" (seconds, ascending, non-overlapping). */
export function parseSegments(spec: string): Interval[] {
  const out = spec.split(',').map((part) => {
    const m = /^\s*(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*$/.exec(part);
    if (!m) throw new Error(`Bad segment "${part}" (use start-end in seconds)`);
    const start = Number(m[1]);
    const end = Number(m[2]);
    if (!(end > start)) throw new Error(`Segment "${part}" ends before it starts`);
    return { start, end };
  });
  for (let i = 1; i < out.length; i++) {
    if (out[i]!.start < out[i - 1]!.end) throw new Error(`Segments overlap or are out of order at "${spec.split(',')[i]}"`);
  }
  return out;
}

export interface Assignment {
  item: RecordingItem;
  segment: Interval;
  warnings: string[];
}

export interface SectionPlan {
  ok: boolean;
  error?: string;
  assignments: Assignment[];
  warnings: string[];
}

/**
 * Maps detected segments to the section's items in order. Refuses on a count mismatch.
 * Flags (does not silently accept) boundaries that are too close or clip lengths that look wrong.
 */
export function planSection(section: RecordingSection, segments: Interval[], minGap = 0.8): SectionPlan {
  if (segments.length !== section.items.length) {
    return {
      ok: false,
      error: `${section.id}: found ${segments.length} clip(s), expected ${section.items.length}. Nothing was imported.`,
      assignments: [],
      warnings: [],
    };
  }
  const assignments = section.items.map((item, i) => {
    const seg = segments[i]!;
    const warnings: string[] = [];
    const len = seg.end - seg.start;
    const [min, max] = DURATION_WINDOW[item.kind];
    if (len < min) warnings.push(`too short (${len.toFixed(2)} s; expected ≥ ${min} s)`);
    if (len > max) warnings.push(`too long (${len.toFixed(2)} s; expected ≤ ${max} s) — two items merged, or extra speech?`);
    const prev = segments[i - 1];
    const next = segments[i + 1];
    if (prev && seg.start - prev.end < minGap) warnings.push(`only ${(seg.start - prev.end).toFixed(2)} s pause before — boundary uncertain`);
    if (next && next.start - seg.end < minGap) warnings.push(`only ${(next.start - seg.end).toFixed(2)} s pause after — boundary uncertain`);
    return { item, segment: seg, warnings };
  });
  return {
    ok: true,
    assignments,
    warnings: assignments.flatMap((a) => a.warnings.map((w) => `${a.item.assetIds[0]} ("${a.item.say}"): ${w}`)),
  };
}

/** Where a clip is used in the curriculum (for the review sheet). */
export function usageOf(asset: AudioAsset): string {
  for (const u of units) {
    const g = u.graphemes.find((x) => x.soundAudioId === asset.id || x.nameAudioId === asset.id);
    if (g) {
      const reviewedIn = units.filter((v) => v.review?.graphemeIds.includes(g.id)).map((v) => v.titleHe);
      return asset.id === g.soundAudioId
        ? `${u.titleHe}: sound of "${g.letter}" — letter introduction, sound→letter practice and assessment, blending demo, decoding hint${reviewedIn.length ? `; reviewed in ${reviewedIn.join(', ')}` : ''}`
        : `${u.titleHe}: name of "${g.letter}" — "letter name" button on the letter introduction`;
    }
    const w = u.words.find((x) => x.audioId === asset.id);
    if (w) {
      const roles = ['word introduction', 'listening practice'];
      if (u.words[0]?.id === w.id) roles.push('unit intro demo');
      if (!w.oralOnly) roles.push('end of blending demo');
      if (u.spellingPracticeWordIds.includes(w.id) || u.assessment.spelling.includes(w.id)) roles.push('spelling prompt');
      if (u.assessment.listening.includes(w.id)) roles.push('listening assessment');
      return `${u.titleHe}: word "${w.text}" — ${roles.join(', ')}`;
    }
    const s = u.sentences?.find((x) => x.audioId === asset.id);
    if (s) return `${u.titleHe}: sentence "${s.text}" — played after reading it, prompt for building it from words`;
  }
  return 'not used by any unit';
}

/** The unit that first needs this clip (e.g. "unit-1"). */
export function unitOf(assetId: string): string | undefined {
  return units.find(
    (u) =>
      u.graphemes.some((g) => g.soundAudioId === assetId || g.nameAudioId === assetId) ||
      u.words.some((w) => w.audioId === assetId) ||
      (u.sentences ?? []).some((s) => s.audioId === assetId),
  )?.id;
}

export function expectedOf(assetId: string): string {
  const all = RECORDING_SECTIONS.flatMap((s) => s.items);
  return all.find((i) => i.assetIds.includes(assetId))?.say ?? '?';
}

/**
 * The units this one-session recording plan covers. Later units (4–13) are produced with TTS from
 * the generated script (npm run audio -- tts-script), not from this plan.
 */
export const RECORDING_PLAN_UNIT_IDS = ['unit-1', 'unit-2', 'unit-3'];

/** Sanity: every grapheme/word ID used in the plan exists in the curriculum. */
export function planCoversCurriculum(): string[] {
  const planned = new Set(RECORDING_SECTIONS.flatMap((s) => s.items.flatMap((i) => i.assetIds)));
  const needed = units
    .filter((u) => RECORDING_PLAN_UNIT_IDS.includes(u.id))
    .flatMap((u) => [...u.graphemes.flatMap((g) => [g.soundAudioId, ...(g.nameAudioId ? [g.nameAudioId] : [])]), ...u.words.map((w) => w.audioId)]);
  const problems = needed.filter((id) => !planned.has(id)).map((id) => `missing from plan: ${id}`);
  for (const id of planned) if (!needed.includes(id)) problems.push(`planned but unused: ${id}`);
  // Words in the plan must match the curriculum spelling.
  for (const item of RECORDING_SECTIONS.find((s) => s.id === 'words')!.items) {
    const w = getWord(`w.${item.say}`);
    if (w.audioId !== item.assetIds[0]) problems.push(`word ${item.say} audio id mismatch`);
  }
  for (const item of RECORDING_SECTIONS.find((s) => s.id === 'sounds')!.items) {
    const g = getGrapheme(`g.${item.assetIds[0]!.split('.')[1]}`);
    if (g.soundAudioId !== item.assetIds[0]) problems.push(`sound ${item.say} id mismatch`);
  }
  return problems;
}
