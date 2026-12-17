import { getDialogueQuestion, getGrapheme, getPhrase, getSentence, getWord, tokenText } from '../content/index.ts';
import { replyDistractors, type QuestionStep } from './lessonPlan.ts';
import { sample, seededRandom, shuffle } from './random.ts';

export interface ChoiceQuestion {
  type: 'choice';
  /** Word IDs (listening, decoding), grapheme IDs (gpc) or sentence IDs. Order is fixed per question. */
  options: string[];
  answer: string;
}

export interface Tile {
  /** Stable tile identity within the question, independent of its position. */
  id: string;
  /** Grapheme ID (letter tiles) or word ID (word tiles in sentence building). */
  graphemeId: string;
  /** Text on the tile: a grapheme ("sh") or a word ("pens"). */
  letter: string;
}

export interface SpellQuestion {
  type: 'spell';
  tiles: Tile[];
  /** Tile IDs that spell the word, in order. */
  answerTileIds: string[];
  /** Expected text; word tiles are joined with spaces, letter tiles without. */
  answer: string;
  /** "" for letter tiles, " " for word tiles. */
  joiner: '' | ' ';
}

export type Question = ChoiceQuestion | SpellQuestion;

/** Seed for one question. Stable across reloads, different per round and per session. */
export function questionSeed(sessionId: string, stepId: string, round: number): string {
  return `${sessionId}|${stepId}|${round}`;
}

function choice(target: string, pool: string[], distractorCount: number, seed: string): ChoiceQuestion {
  const rand = seededRandom(seed);
  const others = pool.filter((x) => x !== target);
  const distractors = sample(others, Math.min(distractorCount, others.length), rand);
  return { type: 'choice', options: shuffle([target, ...distractors], rand), answer: target };
}

export function buildQuestion(step: QuestionStep, seed: string): Question {
  switch (step.kind) {
    case 'listenChoose':
    case 'decodeChoose':
      return choice(step.wordId, step.optionPool, 2, seed);
    case 'listenPhrase':
      return choice(step.phraseId, step.optionPool, 2, seed);
    case 'dialogueQuestion': {
      const rand = seededRandom(seed);
      const q = getDialogueQuestion(step.questionId);
      return { type: 'choice', options: shuffle([...new Set(step.optionPool)], rand), answer: q.correctOptionId };
    }
    case 'chooseReply': {
      const rand = seededRandom(seed);
      const valid = getPhrase(step.phraseId).replyIds ?? [];
      const correct = valid[Math.floor(rand() * valid.length)]!;
      const wrong = sample(replyDistractors(step.phraseId, step.optionPool), 2, rand);
      return { type: 'choice', options: shuffle([correct, ...wrong], rand), answer: correct };
    }
    case 'readSentence': {
      // Prefer wrong meanings that share a word with the target, so the choice needs real reading
      // of the whole sentence rather than spotting one known word.
      const rand = seededRandom(seed);
      const words = new Set(getSentence(step.sentenceId).tokens.map((t) => t.wordId));
      const others = [...new Set(step.optionPool)].filter((id) => id !== step.sentenceId);
      const sharing = others.filter((id) => getSentence(id).tokens.some((t) => words.has(t.wordId)));
      const rest = others.filter((id) => !sharing.includes(id));
      const picked = sample(sharing, Math.min(2, sharing.length), rand);
      const fill = sample(rest, Math.min(2 - picked.length, rest.length), rand);
      return { type: 'choice', options: shuffle([step.sentenceId, ...picked, ...fill], rand), answer: step.sentenceId };
    }
    case 'buildSentence': {
      const rand = seededRandom(seed);
      const sentence = getSentence(step.sentenceId);
      const wordTiles: Tile[] = sentence.tokens.map((t, i) => ({ id: `word-${i}-${t.wordId}`, graphemeId: t.wordId, letter: tokenText(t) }));
      const used = new Set(sentence.tokens.map((t) => t.wordId));
      const extra: Tile[] = sample(step.wordPool.filter((id) => !used.has(id)), 1, rand).map((id, i) => ({
        id: `word-x${i}-${id}`,
        graphemeId: id,
        letter: getWord(id).text,
      }));
      return {
        type: 'spell',
        tiles: shuffle([...wordTiles, ...extra], rand),
        answerTileIds: wordTiles.map((t) => t.id),
        answer: wordTiles.map((t) => t.letter).join(' '),
        joiner: ' ',
      };
    }
    case 'soundChoose': {
      // Letters that make the same sound (e.g. c and k for /k/) are both correct: never offer the
      // other one as a wrong option.
      const ipa = getGrapheme(step.graphemeId).ipa;
      const pool = step.optionPool.filter((g) => g === step.graphemeId || getGrapheme(g).ipa !== ipa);
      return choice(step.graphemeId, pool, 3, seed);
    }
    case 'spell': {
      const rand = seededRandom(seed);
      const word = getWord(step.wordId);
      const letterOf = (gId: string) => getGrapheme(gId).letter;
      const wordTiles: Tile[] = word.graphemeIds.map((gId, i) => ({
        id: `tile-${i}-${gId}`,
        graphemeId: gId,
        letter: letterOf(gId),
      }));
      // Distractor tiles never include a letter that spells a sound already in the word
      // (so "kap" for "cap" cannot be built and marked wrong for a sound-correct choice).
      const wordSounds = new Set(word.graphemeIds.map((g) => getGrapheme(g).ipa));
      const distractorPool = step.letterPool.filter((g) => !word.graphemeIds.includes(g) && !wordSounds.has(getGrapheme(g).ipa));
      const distractorTiles: Tile[] = sample(distractorPool, 2, rand).map((gId, i) => ({
        id: `tile-x${i}-${gId}`,
        graphemeId: gId,
        letter: letterOf(gId),
      }));
      return {
        type: 'spell',
        tiles: shuffle([...wordTiles, ...distractorTiles], rand),
        answerTileIds: wordTiles.map((t) => t.id),
        answer: word.text,
        joiner: '',
      };
    }
  }
}
