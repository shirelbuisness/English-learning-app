/** Content types for curriculum data. Plain data only — no logic, no UI. */

/** 'sentences' (reading short sentences for meaning, building sentences from words) is assessed only in units that have sentences. */
export type Skill = 'listening' | 'gpc' | 'decoding' | 'spelling' | 'sentences' | 'phrases' | 'replies' | 'comprehension';

export type AudioContentType = 'phoneme' | 'letter-name' | 'word' | 'sentence';

/**
 * Audio lifecycle:
 * - placeholder: development tone, not speech.
 * - generated: new speech (TTS output or a human recording) that nobody has reviewed yet.
 * - reviewed: a fluent reviewer confirmed the pronunciation.
 * - approved: reviewed AND licensing evidence recorded; the only status eligible for release.
 * - rejected: failed review; must be replaced.
 */
export type AudioReviewStatus = 'placeholder' | 'generated' | 'reviewed' | 'approved' | 'rejected';

export interface AudioSource {
  kind: 'placeholder' | 'tts' | 'human-recording';
  /** Tool and exact version used to produce the file (TTS engine, recorder, ffmpeg). */
  tool?: string;
  toolVersion?: string;
  /** TTS model and voice identifiers (e.g. revision hash) for reproducible regeneration. */
  model?: string;
  voiceId?: string;
  /** Person who recorded the clip (human recordings), as named in their written release. */
  speaker?: string;
  createdOn?: string;
}

export interface AudioLicense {
  /** License or legal basis for redistributing THIS file (e.g. "CC0-1.0 (speaker release)"). */
  name: string;
  /** Where the evidence is kept: URLs to license texts, release form location, etc. */
  evidence: string[];
  attribution?: string;
  notes?: string;
}

export interface AudioAsset {
  /** Stable asset ID referenced by content. Never reuse an ID for different audio. */
  id: string;
  /** Root-relative URL of the bundled file. Replacements keep the same path. */
  path: string;
  lang: 'en-US';
  /** Voice or speaker label shown to reviewers; "placeholder-tone" for development tones. */
  voice: string;
  contentType: AudioContentType;
  /** What the clip must say (word or letter name), and the intended phoneme for phoneme clips. */
  text: string;
  ipa?: string;
  source: AudioSource;
  license?: AudioLicense;
  review: {
    status: AudioReviewStatus;
    reviewer?: string;
    reviewedOn?: string;
    notes?: string;
  };
}

export interface Grapheme {
  /** Stable ID, e.g. "g.s". */
  id: string;
  /** Lowercase grapheme shown to the learner. */
  letter: string;
  /** Phoneme in IPA (for documentation and reviewers). */
  ipa: string;
  /**
   * General American letter name, spelled out for reviewers (e.g. "ess"). Absent for digraphs
   * (sh, ch, th, ck, ll), which are two letters for one sound and have no name of their own.
   */
  letterName?: string;
  soundAudioId: string;
  nameAudioId?: string;
  /** Short Hebrew guidance on producing/recognising the sound. */
  hebrewSoundHint: string;
}

export interface Word {
  /** Stable ID, e.g. "w.sat". */
  id: string;
  text: string;
  /** Graphemes in reading order. Every one must be taught before the word is decoded. */
  graphemeIds: string[];
  audioId: string;
  /**
   * - picture (default): concrete word with an illustration; used for listening (choose the picture)
   *   and decoding (read, choose the picture) questions.
   * - function: decodable word without a good picture (small words, verbs, adjectives: in, on,
   *   big, run). Taught by sound and Hebrew meaning, blended, spelled and read in sentences.
   * - heart: high-frequency word that cannot be sounded out with the graphemes taught so far
   *   (a, the, is, I, his). Learned as a whole ("by heart") and read only inside sentences.
   */
  kind?: 'picture' | 'function' | 'heart';
  /** Key of the illustration rendered by the UI (picture words). "emoji:…" renders that emoji. */
  imageId?: string;
  /** Short Hebrew meaning. */
  hebrewMeaning: string;
  /** One-sentence Hebrew explanation; "{w}" marks where the English word is rendered (LTR). */
  hebrewExplanation: string;
  /**
   * Oral vocabulary only: taught for listening and meaning, never decoded or spelled in this unit
   * (e.g. it needs graphemes not yet taught). graphemeIds may then be empty.
   */
  oralOnly?: boolean;
}

/** A short sentence built only from taught words. */
export interface Sentence {
  /** Stable ID, e.g. "s.the-sun-is-hot". */
  id: string;
  /** Exact text shown to the learner (lowercase except "I"; capitals are not yet taught). */
  text: string;
  /** The words in order. plural: the word plus a final "s" (pens). */
  tokens: { wordId: string; plural?: boolean }[];
  /** Final punctuation; default ".". */
  end?: '.' | '?';
  hebrewMeaning: string;
  audioId: string;
}

/**
 * An everyday phrase or question, learned by ear: hear it, see its meaning, recognise the meaning
 * from sound alone. Not decoded or spelled; reading it is not assessed (it may include words the
 * learner cannot yet sound out). Its audio clip is an AudioAsset of contentType 'sentence'.
 */
export interface Phrase {
  /** Stable ID, e.g. "p.how-are-you". */
  id: string;
  /** Exact text (shown to the learner as print exposure, never as a reading test). */
  text: string;
  hebrewMeaning: string;
  audioId: string;
  /** For a question: phrases that answer it. Any of them is a correct reply. */
  replyIds?: string[];
}

/**
 * A short exchange between two speakers, built only from already-taught phrases (no new audio:
 * each line reuses an existing phrase's clip). Followed by comprehension questions in Hebrew,
 * answered by listening to candidate phrases and choosing the one that fits.
 */
export interface DialogueLine {
  speaker: 'a' | 'b';
  phraseId: string;
}

export interface DialogueQuestion {
  /** Stable ID, e.g. "dq.food-a" (two dot-separated parts, like other content IDs). */
  id: string;
  /** The question itself, in Hebrew (no audio: Hebrew text is read by an adult or the learner). */
  textHe: string;
  correctOptionId: string;
  /** Candidate phrase IDs, including correctOptionId. At least 3, heard not read. */
  optionIds: string[];
}

export interface Dialogue {
  id: string;
  titleHe: string;
  lines: DialogueLine[];
  questions: DialogueQuestion[];
}

/** Teacher-facing notes for the lesson document (docs/curriculum). Not shown in the app. */
export interface LessonNotes {
  /** One learning goal, in Hebrew. */
  goalHe: string;
  /** How the language works here (the explanation an excellent teacher gives), in Hebrew. */
  explanationHe: string;
  /** Hands-on phonics activity (demonstration, blending, reading, writing), in Hebrew. */
  phonicsActivityHe: string;
  /** Typical mistakes and the feedback to give. */
  commonErrors: { errorHe: string; feedbackHe: string }[];
  /** Adaptation per learner profile (starting point, pace, practice), in Hebrew. */
  profiles: { age8: string; age10: string; age13: string };
}

export interface Unit {
  id: string;
  /** Short Hebrew title (no English letters; the UI renders the unit's letters separately, LTR). */
  titleHe: string;
  /** Units that must be completed first. Their graphemes and words count as already taught. */
  prerequisiteUnitIds: string[];
  /** Optional short retrieval practice of earlier material at the start of the unit. */
  review?: {
    graphemeIds: string[]; // sound → letter recognition
    wordIds: string[]; // decoding of earlier words
    sentenceIds?: string[]; // reading of earlier sentences for meaning
    phraseIds?: string[]; // hearing earlier phrases, choosing the Hebrew meaning
  };
  /** Graphemes in teaching order. */
  graphemes: Grapheme[];
  /** Words in the order their meaning is introduced. */
  words: Word[];
  /** Graphemes are introduced in these groups; practice follows each group. */
  graphemeGroups: string[][];
  /** Sentences in teaching order (read for meaning, then built from word tiles). */
  sentences?: Sentence[];
  /** Oral phrases in teaching order (heard, then recognised by meaning; questions also get replies). */
  phrases?: Phrase[];
  /** Two-speaker dialogues built from already-taught phrases, with Hebrew comprehension questions. */
  dialogues?: Dialogue[];
  /**
   * Sentence IDs practised (read for meaning, then built from word tiles). Sentences not listed
   * here are met first in the assessment, so reading them is a true independent demonstration.
   */
  sentenceBuildIds?: string[];
  /**
   * Blending demonstrations per grapheme group (default: every newly decodable word). Later words
   * go straight to guided reading, where the "play the sounds" hint is always available.
   */
  blendDemosPerGroup?: number;
  /**
   * Hebrew support level (principle 6: reduced gradually). "onRequest": a word's longer Hebrew
   * explanation is shown only when the learner asks; the short meaning is always shown, and heart
   * words keep their explanation. Default: full support.
   */
  hebrewHelp?: 'full' | 'onRequest';
  notes?: LessonNotes;
  /** Words used for guided spelling practice. */
  spellingPracticeWordIds: string[];
  /** Independent assessment items, one list per skill. */
  assessment: {
    listening: string[]; // word IDs
    gpc: string[]; // grapheme IDs
    decoding: string[]; // word IDs
    spelling: string[]; // word IDs
    sentences?: string[]; // sentence IDs: read and choose the Hebrew meaning
    phrases?: string[]; // phrase IDs: hear and choose the Hebrew meaning
    replies?: string[]; // question phrase IDs: hear and choose a fitting reply
    comprehension?: string[]; // dialogue question IDs: hear the dialogue, answer in Hebrew by choosing a heard phrase
  };
}
