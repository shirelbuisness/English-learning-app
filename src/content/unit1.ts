import type { Unit } from './types.ts';

/**
 * Unit 1 — approved working curriculum (owner brief, Milestone 3).
 * Graphemes: s /s/, a /æ/, t /t/, p /p/, i /ɪ/, m /m/ (lowercase, General American).
 * Words: sat, tap, pat, sit, mat, map. No other words or correspondences may be added.
 *
 * hebrewSoundHint texts are instructional hypotheses (pedagogy review, 2026-11-23), not established
 * findings about Hebrew-to-English transfer. Validate them with the actual learners.
 */
export const unit1: Unit = {
  id: 'unit-1',
  titleHe: 'שיעור 1',
  prerequisiteUnitIds: [],
  graphemes: [
    {
      id: 'g.s',
      letter: 's',
      ipa: '/s/',
      letterName: 'ess',
      soundAudioId: 'phoneme.s',
      nameAudioId: 'letter-name.s',
      hebrewSoundHint: 'צליל ארוך כמו לחישה של נחש: ססס.',
    },
    {
      id: 'g.a',
      letter: 'a',
      ipa: '/æ/',
      letterName: 'ay',
      soundAudioId: 'phoneme.a',
      nameAudioId: 'letter-name.a',
      hebrewSoundHint: 'פותחים את הפה רחב. הצליל נמצא בין אַ לבין אֶ.',
    },
    {
      id: 'g.t',
      letter: 't',
      ipa: '/t/',
      letterName: 'tee',
      soundAudioId: 'phoneme.t',
      nameAudioId: 'letter-name.t',
      hebrewSoundHint: 'צליל קצר מאוד, כמו ט עם נשיפת אוויר קטנה, בלי "אֶ" אחריו.',
    },
    {
      id: 'g.p',
      letter: 'p',
      ipa: '/p/',
      letterName: 'pee',
      soundAudioId: 'phoneme.p',
      nameAudioId: 'letter-name.p',
      hebrewSoundHint: 'צליל קצר מאוד, כמו פּ עם נשיפת אוויר, בלי "אֶ" אחריו.',
    },
    {
      id: 'g.i',
      letter: 'i',
      ipa: '/ɪ/',
      letterName: 'eye',
      soundAudioId: 'phoneme.i',
      nameAudioId: 'letter-name.i',
      hebrewSoundHint: 'צליל קצר ורפוי, בין אִ לבין אֶ. הפה פחות מתוח.',
    },
    {
      id: 'g.m',
      letter: 'm',
      ipa: '/m/',
      letterName: 'em',
      soundAudioId: 'phoneme.m',
      nameAudioId: 'letter-name.m',
      hebrewSoundHint: 'שפתיים סגורות והצליל יוצא מהאף: מממ.',
    },
  ],
  words: [
    {
      id: 'w.map',
      text: 'map',
      graphemeIds: ['g.m', 'g.a', 'g.p'],
      audioId: 'word.map',
      imageId: 'img.map',
      hebrewMeaning: 'מפה',
      hebrewExplanation: '{w} זו מפה. בעזרת מפה מוצאים את הדרך.',
    },
    {
      id: 'w.mat',
      text: 'mat',
      graphemeIds: ['g.m', 'g.a', 'g.t'],
      audioId: 'word.mat',
      imageId: 'img.mat',
      hebrewMeaning: 'שטיחון',
      hebrewExplanation: '{w} זה שטיחון, למשל ליד הדלת.',
    },
    {
      id: 'w.sit',
      text: 'sit',
      graphemeIds: ['g.s', 'g.i', 'g.t'],
      audioId: 'word.sit',
      imageId: 'img.sit',
      hebrewMeaning: 'לשבת',
      hebrewExplanation: '{w} פירושו לשבת. כשאומרים {w}, מתיישבים.',
    },
    {
      id: 'w.sat',
      text: 'sat',
      graphemeIds: ['g.s', 'g.a', 'g.t'],
      audioId: 'word.sat',
      imageId: 'img.sat',
      hebrewMeaning: 'ישב (בעבר)',
      hebrewExplanation: '{w} פירושו ישב. זה כבר קרה, בעבר.',
    },
    {
      id: 'w.tap',
      text: 'tap',
      graphemeIds: ['g.t', 'g.a', 'g.p'],
      audioId: 'word.tap',
      imageId: 'img.tap',
      hebrewMeaning: 'דפיקה קלה',
      hebrewExplanation: '{w} זו דפיקה קלה עם קצה האצבע, למשל על השולחן.',
    },
    {
      id: 'w.pat',
      text: 'pat',
      graphemeIds: ['g.p', 'g.a', 'g.t'],
      audioId: 'word.pat',
      imageId: 'img.pat',
      hebrewMeaning: 'טפיחה עדינה',
      hebrewExplanation: '{w} זו טפיחה עדינה עם כף היד, למשל על הכתף של חבר כדי לעודד אותו.',
    },
  ],
  graphemeGroups: [['g.s', 'g.a'], ['g.t'], ['g.p'], ['g.i'], ['g.m']],
  spellingPracticeWordIds: ['w.sat', 'w.map', 'w.pat'],
  assessment: {
    listening: ['w.tap', 'w.mat', 'w.sit'],
    gpc: ['g.p', 'g.i', 'g.m', 'g.t'],
    decoding: ['w.pat', 'w.map', 'w.sat'],
    spelling: ['w.tap', 'w.mat', 'w.sit'],
  },
};
