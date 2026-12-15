import type { Unit } from './types.ts';

/**
 * Unit 3 — owner-authorised continued unit development (2026-11-23). Prerequisite: Unit 2
 * (Unit 1: s a t p i m; Unit 2: n o d). New graphemes: c /k/, g /ɡ/, k /k/ (lowercase,
 * General American). New words: cat, cap, gap, dig, kid, kit (owner replaced "pig" with "gap", 2026-11-24). All CVC, no clusters, digraphs or
 * double letters, decodable with s a t p i m n o d c g k only, each containing a new grapheme.
 *
 * Why c, g, k and not e or u:
 * - The illustrative sequence in docs/research/hebrew-english-transfer.md §8 R1 (explicitly not
 *   the project's sequence) completes its second step with c and g after m d o, and delays the
 *   vowels e and u because e vs a vs u are the pairs most likely to merge for a five-vowel
 *   (Hebrew) listener (P1). Units 1–2 already cover a, i, o. P1/R4 advise adding confusable vowel
 *   pairs only after a perception check shows how these learners hear them; no such check has
 *   been run yet. u (/ʌ/) is close to both the taught /æ/ and /ɑ/ in General American (cup/cop
 *   is one of R4's own candidate contrasts), so adding u now carries the same risk as e.
 * - k is a third consonant that adds no new vowel risk. Its letter name ("kay") starts with its
 *   sound, unlike c ("see") and g ("gee"), whose names are listed as misleading for their sounds
 *   (O3, R2).
 * - Cost: c and k spell the same sound. Hebrew-literate learners already know two letters for one
 *   sound (ק and כ, ט and ת), so the hint uses that analogy. That this analogy helps is
 *   ASSUMPTION — needs review. In this unit k appears only before i and c only before a, which
 *   matches the common English convention (k before i/e, c before a/o/u); the k hint states it
 *   in child terms. ASSUMPTION — needs review (convention stated from general phonics practice,
 *   no source in docs/research).
 *
 * Grapheme order (graphemeGroups), one grapheme per group as in Units 1–2:
 * - c first: cat and cap are decodable immediately with the known vowel a.
 * - g second: gap (with known a) and dig (with known i) become decodable.
 * - k last: introduced after c so that "a second letter for the same sound" is presented
 *   explicitly against an already-known letter (kid, kit).
 *
 * Words: picturable, age-neutral, unambiguous. Avoided: "can"/"man" (General American /æ/ is
 * commonly raised before nasals, as noted in Unit 2 — ASSUMPTION — needs review), "dog"
 * (General American vowel varies between /ɑ/ and /ɔ/ and would not reliably model the taught o),
 * "cop" (slang), "cot" (camp bed vs baby bed, unclear picture), "tag" (price tag vs game),
 * "gas" (fuel vs gas), "god". No new word contains o; the o words of Unit 2 are spaced through
 * the review instead.
 *
 * No oralOnly word is included (same reasoning as Unit 2).
 *
 * hebrewSoundHint texts are instructional hypotheses, not established findings about
 * Hebrew-to-English transfer. Validate them with the actual learners.
 *
 * Expected Hebrew→English transfer issues, per item:
 * - g.c: the letter name "see" (/si/) begins with /s/, not /k/; letter name vs letter sound is a
 *   documented risk and c is named among the misleading names (O3, R2). Learners may read c as
 *   /s/. Visual: c is o with an opening (review includes o).
 * - g.g: the letter name "gee" (/dʒi/, like Hebrew ג׳) differs from the sound /ɡ/ (O3, R2).
 *   Hebrew has /ɡ/, so the sound itself is low risk (ASSUMPTION — needs review). Visual: lower-case
 *   g differs from capital G (O5) and may be shown in a two-storey font form; risk of g/q
 *   confusion (related to O7). ASSUMPTION — needs review.
 * - g.k: Hebrew has /k/; low risk for the sound. English initial /k/ is aspirated; no dedicated
 *   teaching (R5). The two-letters-one-sound choice is a spelling risk, not a reading risk.
 *   ASSUMPTION — needs review.
 * - All three are stops: risk of an added vowel when said in isolation (R2).
 * - w.cat, w.cap: /æ/ may be collapsed onto Hebrew /a/ (P1); cat/cap differ only in the final
 *   stop. Learners may spell them with k. ASSUMPTION — needs review.
 * - w.gap: initial /ɡ/ vs /k/ contrasts with cap (voicing; P10 hypothesis). w.dig: word-final /ɡ/ may be heard as /k/ because final voiced stops are partly
 *   devoiced in English (same hypothesis as Unit 2 sad/sat). Related to the voicing hypothesis
 *   P10 (/b/ heard as /p/), which is itself unverified. ASSUMPTION — needs review.
 * - w.kid, w.kit: minimal pair differing only in final /d/–/t/ voicing (same hypothesis as
 *   above). Learners may spell them with c. "kid" is everyday informal English for a child; the
 *   "young goat" meaning is not taught. ASSUMPTION — needs review.
 * - w.kit: Hebrew speakers may know the borrowed word "קיט" (e.g. in product names); if so it
 *   supports meaning (R14) but may carry a Hebrew-adapted vowel. ASSUMPTION — needs review.
 */
export const unit3: Unit = {
  id: 'unit-3',
  titleHe: 'שיעור 3',
  prerequisiteUnitIds: ['unit-2'],
  review: {
    // o: visually close to the new letter c (c is an open o).
    // d: voiced stop like the new g, and the round-plus-stick shape is close to g in some fonts.
    graphemeIds: ['g.o', 'g.d'],
    // Unit 2 o words, spaced here because no new word contains o.
    // dot: o and d (both review graphemes). mop: contrasts with the new a/i words.
    wordIds: ['w.dot', 'w.mop'],
  },
  graphemes: [
    {
      id: 'g.c',
      letter: 'c',
      ipa: '/k/',
      letterName: 'see',
      soundAudioId: 'phoneme.c',
      nameAudioId: 'letter-name.c',
      hebrewSoundHint:
        'צליל קצר מאוד, כמו ק, בלי "אֶ" אחריו. שם האות נשמע כמו "סִי", אבל במילים האלה היא נשמעת כמו ק.',
    },
    {
      id: 'g.g',
      letter: 'g',
      ipa: '/ɡ/',
      letterName: 'gee',
      soundAudioId: 'phoneme.g',
      nameAudioId: 'letter-name.g',
      hebrewSoundHint:
        'צליל קצר מאוד, כמו ג, בלי "אֶ" אחריו. שם האות נשמע כמו "ג׳י", אבל הצליל שלה הוא ג.',
    },
    {
      id: 'g.k',
      letter: 'k',
      ipa: '/k/',
      letterName: 'kay',
      soundAudioId: 'phoneme.k',
      nameAudioId: 'letter-name.k',
      hebrewSoundHint:
        'גם האות הזאת נשמעת כמו ק. לפעמים שתי אותיות עושות אותו צליל, כמו ט ו-ת. לפני אִ כותבים בדרך כלל את האות הזאת.',
    },
  ],
  words: [
    {
      id: 'w.cat',
      text: 'cat',
      graphemeIds: ['g.c', 'g.a', 'g.t'],
      audioId: 'word.cat',
      imageId: 'img.cat',
      hebrewMeaning: 'חתול / חתולה',
      hebrewExplanation: '{w} זו חיה קטנה עם שפם, שאומרת מיאו.',
    },
    {
      id: 'w.cap',
      text: 'cap',
      graphemeIds: ['g.c', 'g.a', 'g.p'],
      audioId: 'word.cap',
      imageId: 'img.cap',
      hebrewMeaning: 'כובע מצחייה',
      hebrewExplanation: '{w} זה כובע עם מצחייה מקדימה, שמגן מהשמש.',
    },
    {
      id: 'w.gap',
      text: 'gap',
      graphemeIds: ['g.g', 'g.a', 'g.p'],
      audioId: 'word.gap',
      imageId: 'img.gap',
      hebrewMeaning: 'רווח',
      hebrewExplanation: '{w} זה רווח, מקום ריק בין שני דברים.',
    },
    {
      id: 'w.dig',
      text: 'dig',
      graphemeIds: ['g.d', 'g.i', 'g.g'],
      audioId: 'word.dig',
      imageId: 'img.dig',
      hebrewMeaning: 'לחפור',
      hebrewExplanation: '{w} פירושו לחפור, כמו שחופרים בור באדמה.',
    },
    {
      id: 'w.kid',
      text: 'kid',
      graphemeIds: ['g.k', 'g.i', 'g.d'],
      audioId: 'word.kid',
      imageId: 'img.kid',
      hebrewMeaning: 'ילד / ילדה',
      hebrewExplanation: '{w} פירושו ילד או ילדה. זו מילה יומיומית.',
    },
    {
      id: 'w.kit',
      text: 'kit',
      graphemeIds: ['g.k', 'g.i', 'g.t'],
      audioId: 'word.kit',
      imageId: 'img.kit',
      hebrewMeaning: 'ערכה',
      hebrewExplanation: '{w} זו ערכה: קופסה עם כל הדברים שצריך לדבר אחד, כמו ערכת עזרה ראשונה.',
    },
  ],
  graphemeGroups: [['g.c'], ['g.g'], ['g.k']],
  // One c word, one k word and one g word, so guided practice models the c/k choice.
  spellingPracticeWordIds: ['w.cat', 'w.kid', 'w.dig'],
  assessment: {
    listening: ['w.cat', 'w.dig', 'w.kit'],
    // g.d included to check the new /ɡ/ against the known voiced stop /d/.
    // c and k share a sound: a sound→letter item for /k/ must not offer the other as a wrong option.
    gpc: ['g.c', 'g.g', 'g.k', 'g.d'],
    decoding: ['w.cap', 'w.gap', 'w.kid'],
    // None is a practice word; cap/gap contrast c and g, kid→kit contrasts the final sound.
    spelling: ['w.cap', 'w.kit', 'w.gap'],
  },
};
