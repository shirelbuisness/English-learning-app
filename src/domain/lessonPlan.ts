import { getDialogue, getDialogueQuestion, getPhrase, getSentence, getWord, wordKind } from '../content/index.ts';
import type { Skill, Unit, Word } from '../content/types.ts';

export type Mode = 'practice' | 'assessment';

interface QuestionStepBase {
  id: string;
  mode: Mode;
  skill: Skill;
  /** Practice: step ends after this many rounds answered correctly on the first try. */
  requiredCorrect: number;
  /** Practice: step also ends after this many rounds, so a struggling learner is never stuck. */
  maxRounds: number;
}

export type QuestionStep =
  | (QuestionStepBase & { kind: 'listenChoose'; skill: 'listening'; wordId: string; optionPool: string[] })
  | (QuestionStepBase & { kind: 'soundChoose'; skill: 'gpc'; graphemeId: string; optionPool: string[] })
  | (QuestionStepBase & { kind: 'decodeChoose'; skill: 'decoding'; wordId: string; optionPool: string[] })
  | (QuestionStepBase & { kind: 'spell'; skill: 'spelling'; wordId: string; letterPool: string[] })
  /** Read an English sentence (no audio) and choose its Hebrew meaning. */
  | (QuestionStepBase & { kind: 'readSentence'; skill: 'sentences'; sentenceId: string; optionPool: string[] })
  /** Hear a sentence (with its Hebrew meaning) and build it from word tiles. */
  | (QuestionStepBase & { kind: 'buildSentence'; skill: 'sentences'; sentenceId: string; wordPool: string[] })
  /** Hear a phrase and choose its Hebrew meaning. */
  | (QuestionStepBase & { kind: 'listenPhrase'; skill: 'phrases'; phraseId: string; optionPool: string[] })
  /** Hear a question and choose a fitting reply (the options are played, not read). */
  | (QuestionStepBase & { kind: 'chooseReply'; skill: 'replies'; phraseId: string; optionPool: string[] })
  /** Hebrew comprehension question about a heard dialogue; answer by listening to phrase options. */
  | (QuestionStepBase & { kind: 'dialogueQuestion'; skill: 'comprehension'; questionId: string; optionPool: string[] });

export type Step =
  | { id: string; kind: 'intro' }
  | { id: string; kind: 'learnWord'; wordId: string }
  | { id: string; kind: 'learnGrapheme'; graphemeId: string }
  | { id: string; kind: 'learnPhrase'; phraseId: string }
  | { id: string; kind: 'playDialogue'; dialogueId: string }
  | { id: string; kind: 'blendDemo'; wordId: string }
  | { id: string; kind: 'assessmentIntro' }
  | { id: string; kind: 'complete' }
  | QuestionStep;

export function isQuestionStep(step: Step): step is QuestionStep {
  return (
    step.kind === 'listenChoose' ||
    step.kind === 'soundChoose' ||
    step.kind === 'decodeChoose' ||
    step.kind === 'spell' ||
    step.kind === 'readSentence' ||
    step.kind === 'buildSentence' ||
    step.kind === 'listenPhrase' ||
    step.kind === 'chooseReply' ||
    step.kind === 'dialogueQuestion'
  );
}

/** Can be sounded out with the taught graphemes (heart and oral-only words never count). */
export function isDecodable(word: Word, taught: ReadonlySet<string>): boolean {
  return (
    !word.oralOnly &&
    wordKind(word) !== 'heart' &&
    word.graphemeIds.length > 0 &&
    word.graphemeIds.every((g) => taught.has(g))
  );
}

/** Has a picture, so it can be used in "choose the picture" questions. */
export function isPictureWord(word: Word): boolean {
  return wordKind(word) === 'picture' && !!word.imageId;
}

/** A sentence token is readable if its word is known and either decodable or a known heart word. */
export function sentenceProblems(sentenceId: string, taught: ReadonlySet<string>, known: ReadonlySet<string>): string[] {
  const out: string[] = [];
  for (const t of getSentence(sentenceId).tokens) {
    if (!known.has(t.wordId)) {
      out.push(`${t.wordId} not taught`);
      continue;
    }
    const w = getWord(t.wordId);
    if (wordKind(w) !== 'heart' && !isDecodable(w, taught)) out.push(`${t.wordId} not decodable`);
    if (t.plural && !taught.has('g.s')) out.push(`${t.wordId}: plural s not taught`);
  }
  return out;
}

/** What the learner already knows from earlier units. */
export interface LessonContext {
  priorGraphemeIds: string[];
  priorWordIds: string[];
  priorSentenceIds?: string[];
  priorPhraseIds?: string[];
}

const NO_PRIOR: LessonContext = { priorGraphemeIds: [], priorWordIds: [], priorSentenceIds: [], priorPhraseIds: [] };

const PRACTICE = { mode: 'practice' as const, requiredCorrect: 1, maxRounds: 3 };
const SOUND_PRACTICE = { mode: 'practice' as const, requiredCorrect: 2, maxRounds: 4 };
const ASSESSMENT = { mode: 'assessment' as const, requiredCorrect: 1, maxRounds: 1 };
const REVIEW = { mode: 'practice' as const, requiredCorrect: 1, maxRounds: 2 };
const SENTENCE_PRACTICE = { mode: 'practice' as const, requiredCorrect: 1, maxRounds: 2 };

/**
 * Builds the lesson as an ordered list of steps with stable IDs derived from content IDs.
 * Order: word meanings (listening) → grapheme groups, each followed by sound practice and by
 * guided decoding of words that just became decodable → spelling practice → independent assessment.
 */
export function buildLessonPlan(unit: Unit, ctx: LessonContext = NO_PRIOR): Step[] {
  const p = unit.id;
  const steps: Step[] = [{ id: `${p}.intro`, kind: 'intro' }];
  const knownWordIds = [...ctx.priorWordIds, ...unit.words.map((w) => w.id)];
  const pictureIds = (ids: string[]) => ids.filter((id) => isPictureWord(getWord(id)));
  const knownPictureIds = pictureIds(knownWordIds);
  const sentenceIds = [...(ctx.priorSentenceIds ?? []), ...(unit.sentences ?? []).map((s) => s.id)];

  // 0. Short retrieval practice of earlier units (spaced review).
  if (unit.review) {
    for (const g of unit.review.graphemeIds) {
      steps.push({ id: `${p}.review.sound.${g}`, kind: 'soundChoose', skill: 'gpc', graphemeId: g, optionPool: [...ctx.priorGraphemeIds], ...REVIEW });
    }
    for (const w of unit.review.wordIds) {
      steps.push({ id: `${p}.review.decode.${w}`, kind: 'decodeChoose', skill: 'decoding', wordId: w, optionPool: pictureIds(ctx.priorWordIds), ...REVIEW });
    }
    for (const sId of unit.review.sentenceIds ?? []) {
      steps.push({ id: `${p}.review.read.${sId}`, kind: 'readSentence', skill: 'sentences', sentenceId: sId, optionPool: [...(ctx.priorSentenceIds ?? [])], ...REVIEW });
    }
  }

  const priorPhraseIds = ctx.priorPhraseIds ?? [];
  const phraseIds = [...priorPhraseIds, ...(unit.phrases ?? []).map((x) => x.id)];
  for (const id of unit.review?.phraseIds ?? []) {
    steps.push({ id: `${p}.review.phrase.${id}`, kind: 'listenPhrase', skill: 'phrases', phraseId: id, optionPool: [...priorPhraseIds], ...REVIEW });
  }

  // 0b. Oral phrases: hear, see the meaning, recognise it by ear; then replies to questions.
  const heard: string[] = [];
  const phrases = unit.phrases ?? [];
  for (let i = 0; i < phrases.length; i += 3) {
    const chunk = phrases.slice(i, i + 3);
    for (const ph of chunk) {
      steps.push({ id: `${p}.learn-phrase.${ph.id}`, kind: 'learnPhrase', phraseId: ph.id });
      heard.push(ph.id);
    }
    // At least three options: earlier phrases fill in when the unit has few so far.
    let pool = [...heard];
    if (pool.length < 3) pool = [...pool, ...priorPhraseIds.slice(-(3 - pool.length))];
    for (const ph of chunk) {
      steps.push({ id: `${p}.phrase.practice.${ph.id}`, kind: 'listenPhrase', skill: 'phrases', phraseId: ph.id, optionPool: pool, ...PRACTICE });
    }
  }
  for (const ph of phrases) {
    if (ph.replyIds?.length) {
      steps.push({ id: `${p}.reply.practice.${ph.id}`, kind: 'chooseReply', skill: 'replies', phraseId: ph.id, optionPool: phraseIds, ...PRACTICE });
    }
  }

  // 0c. Dialogues: hear two voices in sequence, then answer Hebrew comprehension questions.
  for (const d of unit.dialogues ?? []) {
    steps.push({ id: `${p}.dialogue.${d.id}`, kind: 'playDialogue', dialogueId: d.id });
    for (const q of d.questions) {
      steps.push({ id: `${p}.dialogue.q.${q.id}`, kind: 'dialogueQuestion', skill: 'comprehension', questionId: q.id, optionPool: q.optionIds, ...PRACTICE });
    }
  }

  // 1. Meaning and listening, in chunks of three words.
  const introduced: string[] = [];
  for (let i = 0; i < unit.words.length; i += 3) {
    const chunk = unit.words.slice(i, i + 3);
    for (const w of chunk) {
      steps.push({ id: `${p}.learn-word.${w.id}`, kind: 'learnWord', wordId: w.id });
      introduced.push(w.id);
    }
    // Listening ("choose the picture") only for picture words. Fewer than three pictures so far:
    // earlier units' pictures fill the options.
    let pool = pictureIds(introduced);
    if (pool.length < 3) pool = [...pool, ...pictureIds(ctx.priorWordIds).slice(-(3 - pool.length))];
    for (const w of chunk) {
      if (!isPictureWord(w)) continue;
      steps.push({
        id: `${p}.listen.practice.${w.id}`,
        kind: 'listenChoose',
        skill: 'listening',
        wordId: w.id,
        optionPool: pool,
        ...PRACTICE,
      });
    }
  }

  // 2. Graphemes, sound practice and guided decoding, gated by what has been taught.
  const taught = new Set<string>(ctx.priorGraphemeIds);
  const decoded = new Set<string>();
  for (const group of unit.graphemeGroups) {
    let blends = 0;
    for (const g of group) {
      steps.push({ id: `${p}.learn-grapheme.${g}`, kind: 'learnGrapheme', graphemeId: g });
      taught.add(g);
    }
    for (const g of group) {
      steps.push({
        id: `${p}.sound.practice.${g}`,
        kind: 'soundChoose',
        skill: 'gpc',
        graphemeId: g,
        optionPool: [...taught],
        ...SOUND_PRACTICE,
      });
    }
    for (const w of unit.words) {
      if (decoded.has(w.id) || !isDecodable(w, taught)) continue;
      decoded.add(w.id);
      // Words without a picture always get a blending demo: it is their only word-level reading
      // practice before sentences. Picture words also get guided reading, so their demos may be capped.
      if (!isPictureWord(w)) steps.push({ id: `${p}.blend.${w.id}`, kind: 'blendDemo', wordId: w.id });
      else if (unit.blendDemosPerGroup === undefined || blends < unit.blendDemosPerGroup) {
        steps.push({ id: `${p}.blend.${w.id}`, kind: 'blendDemo', wordId: w.id });
        blends++;
      }
      // Words without a picture are read inside sentences instead.
      if (!isPictureWord(w)) continue;
      steps.push({
        id: `${p}.decode.practice.${w.id}`,
        kind: 'decodeChoose',
        skill: 'decoding',
        wordId: w.id,
        optionPool: knownPictureIds,
        ...PRACTICE,
      });
    }
  }

  // 3. Spelling from audio (guided practice).
  const allGraphemes = [...taught];
  for (const wId of unit.spellingPracticeWordIds) {
    steps.push({
      id: `${p}.spell.practice.${wId}`,
      kind: 'spell',
      skill: 'spelling',
      wordId: wId,
      letterPool: [...taught],
      ...PRACTICE,
    });
  }

  // 3b. Sentences: read each for meaning, then build some from word tiles.
  const wordTilePool = knownWordIds.filter((id) => {
    const w = getWord(id);
    return wordKind(w) === 'heart' || isDecodable(w, taught);
  });
  // Practice options never show the meaning of a sentence that is first met in the assessment
  // (unless there are too few other sentences, as in the first unit with sentences).
  let practiceSentencePool = [...(ctx.priorSentenceIds ?? []), ...(unit.sentenceBuildIds ?? [])];
  if (practiceSentencePool.length < 3) practiceSentencePool = sentenceIds;
  for (const sId of unit.sentenceBuildIds ?? []) {
    steps.push({ id: `${p}.read.practice.${sId}`, kind: 'readSentence', skill: 'sentences', sentenceId: sId, optionPool: practiceSentencePool, ...SENTENCE_PRACTICE });
    steps.push({ id: `${p}.build.practice.${sId}`, kind: 'buildSentence', skill: 'sentences', sentenceId: sId, wordPool: wordTilePool, ...SENTENCE_PRACTICE });
  }

  // 4. Independent assessment, one block per skill.
  steps.push({ id: `${p}.assess.intro`, kind: 'assessmentIntro' });
  // At least three pictures to choose from (earlier units fill in), so guessing is not 50%.
  let wordIds = pictureIds(unit.words.map((w) => w.id));
  if (wordIds.length < 3) wordIds = [...wordIds, ...pictureIds(ctx.priorWordIds).slice(-(3 - wordIds.length))];
  for (const wId of unit.assessment.listening) {
    steps.push({ id: `${p}.assess.listening.${wId}`, kind: 'listenChoose', skill: 'listening', wordId: wId, optionPool: wordIds, ...ASSESSMENT });
  }
  for (const gId of unit.assessment.gpc) {
    steps.push({ id: `${p}.assess.gpc.${gId}`, kind: 'soundChoose', skill: 'gpc', graphemeId: gId, optionPool: allGraphemes, ...ASSESSMENT });
  }
  for (const wId of unit.assessment.decoding) {
    steps.push({ id: `${p}.assess.decoding.${wId}`, kind: 'decodeChoose', skill: 'decoding', wordId: wId, optionPool: knownPictureIds, ...ASSESSMENT });
  }
  for (const wId of unit.assessment.spelling) {
    steps.push({ id: `${p}.assess.spelling.${wId}`, kind: 'spell', skill: 'spelling', wordId: wId, letterPool: allGraphemes, ...ASSESSMENT });
  }
  for (const sId of unit.assessment.sentences ?? []) {
    steps.push({ id: `${p}.assess.sentences.${sId}`, kind: 'readSentence', skill: 'sentences', sentenceId: sId, optionPool: sentenceIds, ...ASSESSMENT });
  }

  for (const id of unit.assessment.phrases ?? []) {
    steps.push({ id: `${p}.assess.phrases.${id}`, kind: 'listenPhrase', skill: 'phrases', phraseId: id, optionPool: phraseIds, ...ASSESSMENT });
  }
  for (const id of unit.assessment.replies ?? []) {
    steps.push({ id: `${p}.assess.replies.${id}`, kind: 'chooseReply', skill: 'replies', phraseId: id, optionPool: phraseIds, ...ASSESSMENT });
  }
  for (const id of unit.assessment.comprehension ?? []) {
    steps.push({ id: `${p}.assess.comprehension.${id}`, kind: 'dialogueQuestion', skill: 'comprehension', questionId: id, optionPool: getDialogueQuestion(id).optionIds, ...ASSESSMENT });
  }

  steps.push({ id: `${p}.complete`, kind: 'complete' });
  return steps;
}

/** Wrong replies for a question: everything except the question and its valid replies. */
export function replyDistractors(phraseId: string, pool: string[]): string[] {
  const valid = new Set([phraseId, ...(getPhrase(phraseId).replyIds ?? [])]);
  return [...new Set(pool)].filter((id) => !valid.has(id));
}

/**
 * Returns a list of gate violations: decoding/spelling of a word before all of its graphemes
 * were introduced, or sound practice before the grapheme was introduced. Empty means valid.
 */
export function findGateViolations(unit: Unit, steps: Step[], ctx: LessonContext = NO_PRIOR): string[] {
  const taught = new Set<string>(ctx.priorGraphemeIds);
  const problems: string[] = [];
  const known = new Set([...ctx.priorWordIds, ...unit.words.map((w) => w.id)]);
  for (const step of steps) {
    if (step.kind === 'learnGrapheme') taught.add(step.graphemeId);
    if (step.kind === 'soundChoose' && !taught.has(step.graphemeId)) {
      problems.push(`${step.id}: grapheme not yet taught`);
    }
    if (step.kind === 'blendDemo' || step.kind === 'decodeChoose' || step.kind === 'spell') {
      const word = known.has(step.wordId) ? getWord(step.wordId) : undefined;
      if (!word || !isDecodable(word, taught)) problems.push(`${step.id}: word not decodable yet`);
    }
    if (step.kind === 'spell' && step.letterPool.some((g) => !taught.has(g))) {
      problems.push(`${step.id}: tile uses an untaught grapheme`);
    }
    if ((step.kind === 'listenChoose' || step.kind === 'decodeChoose') && step.optionPool.some((id) => !isPictureWord(getWord(id)))) {
      problems.push(`${step.id}: picture question offers a word without a picture`);
    }
    if (step.kind === 'listenPhrase' || step.kind === 'chooseReply') {
      const heardIds = new Set(steps.filter((s) => s.kind === 'learnPhrase').map((s) => (s.kind === 'learnPhrase' ? s.phraseId : '')));
      const known2 = new Set([...(ctx.priorPhraseIds ?? []), ...heardIds]);
      if (!known2.has(step.phraseId)) problems.push(`${step.id}: phrase not yet heard`);
      for (const id of step.optionPool) if (!known2.has(id)) problems.push(`${step.id}: option ${id} not yet heard`);
      if (step.kind === 'chooseReply' && replyDistractors(step.phraseId, step.optionPool).length < 2) problems.push(`${step.id}: fewer than 2 wrong replies`);
      if (step.kind === 'listenPhrase' && new Set(step.optionPool).size < 3) problems.push(`${step.id}: fewer than 3 options`);
    }
    if (step.kind === 'playDialogue' || step.kind === 'dialogueQuestion') {
      const heardIds = new Set(steps.filter((s) => s.kind === 'learnPhrase').map((s) => (s.kind === 'learnPhrase' ? s.phraseId : '')));
      const known2 = new Set([...(ctx.priorPhraseIds ?? []), ...heardIds]);
      if (step.kind === 'playDialogue') {
        for (const line of getDialogue(step.dialogueId).lines) if (!known2.has(line.phraseId)) problems.push(`${step.id}: line ${line.phraseId} not yet heard`);
      } else {
        const q = getDialogueQuestion(step.questionId);
        if (!known2.has(q.correctOptionId)) problems.push(`${step.id}: correct option not yet heard`);
        for (const id of step.optionPool) if (!known2.has(id)) problems.push(`${step.id}: option ${id} not yet heard`);
        if (!step.optionPool.includes(q.correctOptionId)) problems.push(`${step.id}: correct option missing from pool`);
        if (new Set(step.optionPool).size < 3) problems.push(`${step.id}: fewer than 3 options`);
      }
    }
    if (step.kind === 'readSentence' || step.kind === 'buildSentence') {
      for (const p of sentenceProblems(step.sentenceId, taught, known)) problems.push(`${step.id}: ${p}`);
    }
    if (step.kind === 'buildSentence') {
      for (const id of step.wordPool) {
        const w = known.has(id) ? getWord(id) : undefined;
        if (!w || (wordKind(w) !== 'heart' && !isDecodable(w, taught))) problems.push(`${step.id}: tile word ${id} not readable`);
      }
    }
  }
  return problems;
}
