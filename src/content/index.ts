import type { AudioAsset, Dialogue, DialogueQuestion, Grapheme, Phrase, Sentence, Unit, Word } from './types.ts';
import manifestJson from './audio-manifest.json' with { type: 'json' };
import { unit1 } from './unit1.ts';
import { unit2 } from './unit2.ts';
import { unit3 } from './unit3.ts';
import { oralUnits } from './oralUnits.ts';
import { unit4, unit5, unit6, unit7, unit8, unit9, unit10, unit11, unit12, unit13 } from './units4to13.ts';

export type { AudioAsset, Dialogue, Grapheme, Phrase, Sentence, Unit, Word, Skill } from './types.ts';
export { unit1, unit2, unit3 };

/** All units in course order. Content IDs are unique across the whole course. */
export const units: Unit[] = [unit1, unit2, unit3, unit4, unit5, unit6, unit7, unit8, unit9, unit10, unit11, unit12, unit13, ...oralUnits];

export const audioAssets: AudioAsset[] = manifestJson.assets as AudioAsset[];

const audioById = new Map(audioAssets.map((a) => [a.id, a]));
const graphemeById = new Map(units.flatMap((u) => u.graphemes.map((g) => [g.id, g] as const)));
const wordById = new Map(units.flatMap((u) => u.words.map((w) => [w.id, w] as const)));
const sentenceById = new Map(units.flatMap((u) => (u.sentences ?? []).map((s) => [s.id, s] as const)));

const phraseById = new Map(units.flatMap((u) => (u.phrases ?? []).map((p) => [p.id, p] as const)));

export function getPhrase(id: string): Phrase {
  const p = phraseById.get(id);
  if (!p) throw new Error(`Unknown phrase: ${id}`);
  return p;
}

const dialogueById = new Map(units.flatMap((u) => (u.dialogues ?? []).map((d) => [d.id, d] as const)));
const dialogueQuestionById = new Map(units.flatMap((u) => (u.dialogues ?? []).flatMap((d) => d.questions.map((q) => [q.id, q] as const))));

export function getDialogue(id: string): Dialogue {
  const d = dialogueById.get(id);
  if (!d) throw new Error(`Unknown dialogue: ${id}`);
  return d;
}

export function getDialogueQuestion(id: string): DialogueQuestion {
  const q = dialogueQuestionById.get(id);
  if (!q) throw new Error(`Unknown dialogue question: ${id}`);
  return q;
}

export function getSentence(id: string): Sentence {
  const s = sentenceById.get(id);
  if (!s) throw new Error(`Unknown sentence: ${id}`);
  return s;
}

/** Word kind with the default applied. */
export function wordKind(w: Word): 'picture' | 'function' | 'heart' {
  return w.kind ?? 'picture';
}

/** The surface form of a sentence token ("pen" or, for plural, "pens"). */
export function tokenText(t: { wordId: string; plural?: boolean }): string {
  return getWord(t.wordId).text + (t.plural ? 's' : '');
}

/** The sentence text rebuilt from its tokens (used to check content and spelled answers). */
export function sentenceFromTokens(s: Sentence): string {
  return s.tokens.map(tokenText).join(' ') + (s.end ?? '.');
}

export function getAudioAsset(id: string): AudioAsset {
  const asset = audioById.get(id);
  if (!asset) throw new Error(`Unknown audio asset: ${id}`);
  return asset;
}

export function getGrapheme(id: string): Grapheme {
  const g = graphemeById.get(id);
  if (!g) throw new Error(`Unknown grapheme: ${id}`);
  return g;
}

export function getWord(id: string): Word {
  const w = wordById.get(id);
  if (!w) throw new Error(`Unknown word: ${id}`);
  return w;
}

export function getUnit(id: string): Unit {
  const u = units.find((x) => x.id === id);
  if (!u) throw new Error(`Unknown unit: ${id}`);
  return u;
}

/** All units that must precede `unit`, following prerequisites transitively, in course order. */
export function priorUnits(unit: Unit): Unit[] {
  const needed = new Set<string>();
  const visit = (u: Unit) => {
    for (const id of u.prerequisiteUnitIds) {
      if (!needed.has(id)) {
        needed.add(id);
        visit(getUnit(id));
      }
    }
  };
  visit(unit);
  return units.filter((u) => needed.has(u.id));
}

/** What the learner already knows when starting `unit`. */
export function lessonContext(unit: Unit): { priorGraphemeIds: string[]; priorWordIds: string[]; priorSentenceIds: string[]; priorPhraseIds: string[] } {
  const prior = priorUnits(unit);
  return {
    priorGraphemeIds: prior.flatMap((u) => u.graphemes.map((g) => g.id)),
    priorWordIds: prior.flatMap((u) => u.words.map((w) => w.id)),
    priorSentenceIds: prior.flatMap((u) => (u.sentences ?? []).map((s) => s.id)),
    priorPhraseIds: prior.flatMap((u) => (u.phrases ?? []).map((p) => p.id)),
  };
}

/** Audio asset IDs a unit cannot run without. */
export function mandatoryAudioIds(unit: Unit): string[] {
  return [
    ...unit.graphemes.flatMap((g) => [g.soundAudioId, ...(g.nameAudioId ? [g.nameAudioId] : [])]),
    ...unit.words.map((w) => w.audioId),
    ...(unit.sentences ?? []).map((s) => s.audioId),
    ...(unit.phrases ?? []).map((p) => p.audioId),
  ];
}
