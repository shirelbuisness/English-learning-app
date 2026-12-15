import type { Unit } from './types.ts';

/**
 * Unit 2 — owner-authorised (2026-11-23). Prerequisite: Unit 1 (s a t p i m).
 * New graphemes: n /n/, o /ɑ/, d /d/ (lowercase, General American; o as in "pot", not British /ɒ/).
 * New words: nap, pin, pot, mop, dot, sad. All CVC, no clusters or digraphs, decodable with
 * s a t p i m n o d only, each containing at least one new grapheme.
 *
 * Grapheme order (graphemeGroups), one grapheme per group as in Unit 1's later groups:
 * - n first: a continuous sound (can be held, like s and m) that combines immediately with the
 *   two known vowels (nap, pin), so decodable words are available straight after the first group.
 * - o second: adds a third short vowel that is acoustically far from a and i, following the
 *   advice to keep early vowel contrasts large (docs/research/hebrew-english-transfer.md §8 R1 and
 *   the illustrative sequence there). With n and o known, pot and mop are decodable.
 * - d last: a stop consonant (harder to say in isolation without an added vowel, R2), and the
 *   mirror/rotation partner of p already taught (b/d/p/q confusion, O7/R9). Introducing it after
 *   learners have had more time with p is ASSUMPTION — needs review.
 *
 * Words were chosen for unambiguous line illustrations and age-neutral meanings. "pan" and "man"
 * were avoided because General American /æ/ is commonly raised before nasals, so their vowel
 * would not model the /æ/ taught in Unit 1 (ASSUMPTION — needs review by a phonetically trained
 * reviewer). "top" was avoided (spinning top vs "on top"). "dad" was avoided because its picture
 * is hard to distinguish from "man"/an adult.
 *
 * No oralOnly word is included: none of the candidate words would be used in a later unit soon
 * enough to justify it, and the unit is kept small.
 *
 * hebrewSoundHint texts are instructional hypotheses, not established findings about
 * Hebrew-to-English transfer. Validate them with the actual learners.
 *
 * Expected Hebrew→English transfer issues, per item:
 * - g.n: Hebrew has /n/; low risk. ASSUMPTION — needs review.
 * - g.o: the letter name "oh" (/oʊ/) differs from the sound /ɑ/; letter name vs letter sound is a
 *   documented risk area (hebrew-english-transfer.md R2). Learners may map English /ɑ/ to Hebrew
 *   /o/ (spelling-driven) or merge it with /æ/ onto Hebrew /a/ (vowel-category collapse, P1).
 *   The a/o contrast is therefore included in review and GPC assessment. Which mapping these
 *   learners actually make is ASSUMPTION — needs review (R4 perception check).
 * - g.d: Hebrew has /d/; risk is an added vowel in isolation (R2) and visual confusion with p/b/q
 *   (O7, R9).
 * - w.nap, w.pin: /æ/ vs /ɪ/ contrast already practised in Unit 1 (P1).
 * - w.pot, w.mop, w.dot: /ɑ/ may be heard or read as Hebrew /o/ because of the letter shape and
 *   name (P1, R2). w.mop contrasts with Unit 1 w.map (a/o minimal pair), see review.
 * - w.mop: Hebrew speakers may know a borrowed word for a floor mop; if so it supports meaning
 *   but may carry a Hebrew-adapted vowel. ASSUMPTION — needs review.
 * - w.sad: word-final /d/ vs /t/ (sad vs sat from Unit 1) may be hard to hear because final
 *   voiced stops are partly devoiced in English. ASSUMPTION — needs review.
 */
export const unit2: Unit = {
  id: 'unit-2',
  titleHe: 'שיעור 2',
  prerequisiteUnitIds: ['unit-1'],
  review: {
    // a and i: the known vowels that the new vowel o must be distinguished from.
    // p: the visual partner of the new letter d (O7, R9).
    graphemeIds: ['g.a', 'g.i', 'g.p'],
    // map: minimal pair with the new word mop. sit: shares the vowel of the new word pin.
    wordIds: ['w.map', 'w.sit'],
  },
  graphemes: [
    {
      id: 'g.n',
      letter: 'n',
      ipa: '/n/',
      letterName: 'en',
      soundAudioId: 'phoneme.n',
      nameAudioId: 'letter-name.n',
      hebrewSoundHint: 'כמו נ בעברית. אפשר להאריך את הצליל: נננ.',
    },
    {
      id: 'g.o',
      letter: 'o',
      ipa: '/ɑ/',
      letterName: 'oh',
      soundAudioId: 'phoneme.o',
      nameAudioId: 'letter-name.o',
      hebrewSoundHint:
        'פותחים את הפה גדול, כמו כשאומרים "אָה" אצל הרופא: אַאַ. השפתיים לא עגולות. זה לא אוֹ, גם אם שם האות נשמע כמו אוֹ.',
    },
    {
      id: 'g.d',
      letter: 'd',
      ipa: '/d/',
      letterName: 'dee',
      soundAudioId: 'phoneme.d',
      nameAudioId: 'letter-name.d',
      hebrewSoundHint: 'צליל קצר מאוד, כמו ד, בלי "אֶ" אחריו.',
    },
  ],
  words: [
    {
      id: 'w.nap',
      text: 'nap',
      graphemeIds: ['g.n', 'g.a', 'g.p'],
      audioId: 'word.nap',
      imageId: 'img.nap',
      hebrewMeaning: 'תנומה',
      hebrewExplanation: '{w} זו שינה קצרה באמצע היום.',
    },
    {
      id: 'w.pin',
      text: 'pin',
      graphemeIds: ['g.p', 'g.i', 'g.n'],
      audioId: 'word.pin',
      imageId: 'img.pin',
      hebrewMeaning: 'סיכה',
      hebrewExplanation: '{w} זו סיכה קטנה וחדה עם ראש עגול.',
    },
    {
      id: 'w.pot',
      text: 'pot',
      graphemeIds: ['g.p', 'g.o', 'g.t'],
      audioId: 'word.pot',
      imageId: 'img.pot',
      hebrewMeaning: 'סיר',
      hebrewExplanation: '{w} זה סיר. בסיר מבשלים מרק.',
    },
    {
      id: 'w.mop',
      text: 'mop',
      graphemeIds: ['g.m', 'g.o', 'g.p'],
      audioId: 'word.mop',
      imageId: 'img.mop',
      hebrewMeaning: 'מקל לשטיפת רצפה',
      hebrewExplanation: '{w} הוא מקל עם סמרטוט בקצה. בעזרתו שוטפים את הרצפה.',
    },
    {
      id: 'w.dot',
      text: 'dot',
      graphemeIds: ['g.d', 'g.o', 'g.t'],
      audioId: 'word.dot',
      imageId: 'img.dot',
      hebrewMeaning: 'נקודה',
      hebrewExplanation: '{w} זו נקודה קטנה ועגולה, כמו בסוף משפט.',
    },
    {
      id: 'w.sad',
      text: 'sad',
      graphemeIds: ['g.s', 'g.a', 'g.d'],
      audioId: 'word.sad',
      imageId: 'img.sad',
      hebrewMeaning: 'עצוב / עצובה',
      hebrewExplanation: '{w} פירושו עצוב, ההפך משמח.',
    },
  ],
  graphemeGroups: [['g.n'], ['g.o'], ['g.d']],
  spellingPracticeWordIds: ['w.nap', 'w.pot', 'w.sad'],
  assessment: {
    listening: ['w.pin', 'w.mop', 'w.sad'],
    // g.a included to check the a/o distinction (P1).
    gpc: ['g.n', 'g.o', 'g.d', 'g.a'],
    decoding: ['w.nap', 'w.pot', 'w.sad'],
    spelling: ['w.pin', 'w.mop', 'w.dot'],
  },
};
