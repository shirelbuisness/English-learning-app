import type { Grapheme, Unit, Word } from './types.ts';

/*
 * Units 4–13 — owner-approved content-team plan (2026-12, "תעשה הכל"). Hebrew lesson document
 * generated from this data: docs/curriculum/lessons-04-13.md (npm run docs:curriculum).
 *
 * Design rules applied to every unit here (checked by course.test.ts and lessons.test.ts):
 * - One goal per unit, at most 6 new words (heart words count), 10–15 minutes.
 * - Every word used for reading is built only from graphemes already taught; heart words
 *   (a, the, is, I, his) are taught as wholes and read only inside sentences.
 * - Every new grapheme gets: sound demonstration, sound→letter practice, blending, reading
 *   (words and sentences) and writing (letter tiles; sentence building from word tiles).
 * - Spaced review at the start of every unit: two earlier graphemes, two earlier words and,
 *   from Unit 5, one earlier sentence.
 * - Cultural fit for Haredi learners: home, family, Shabbat, cheder, kosher food, nature and
 *   everyday life; no excluded topics (see the blocklist test). When in doubt, left out
 *   (e.g. "bell", "run" with a runner picture, "dog", "pig" were avoided).
 * - Sentences are lowercase (except "I"): capital letters are not yet taught. Deliberate,
 *   temporary simplification — capitals need their own unit.
 * - /æ/ before a nasal is avoided (General American raising; see unit2.ts), except the function
 *   word "and", which is needed for sentences.
 *
 * Pictures are emoji placeholders ("emoji:…") or bundled line drawings (img.*). Emoji render
 * from the device's system font (offline, no network) and so look different per device; they
 * must be reviewed on the learners' computer and replaced by reviewed illustrations later.
 *
 * hebrewSoundHint texts and all transfer notes are instructional hypotheses — ASSUMPTION — needs
 * review with the actual learners (see docs/research/hebrew-english-transfer.md).
 */

const pic = (id: string, text: string, graphemeIds: string[], emojiOrImg: string, he: string, ex: string): Word => ({
  id,
  text,
  graphemeIds,
  audioId: `word.${text}`,
  imageId: emojiOrImg,
  kind: 'picture',
  hebrewMeaning: he,
  hebrewExplanation: ex,
});
const fn = (id: string, text: string, graphemeIds: string[], he: string, ex: string): Word => ({
  id,
  text,
  graphemeIds,
  audioId: `word.${text}`,
  kind: 'function',
  hebrewMeaning: he,
  hebrewExplanation: ex,
});
const heart = (id: string, text: string, audio: string, he: string, ex: string): Word => ({
  id,
  text,
  graphemeIds: [],
  audioId: `word.${audio}`,
  kind: 'heart',
  hebrewMeaning: he,
  hebrewExplanation: ex,
});
const letter = (
  id: string,
  l: string,
  ipa: string,
  hint: string,
  name?: string,
  soundAudioId = `phoneme.${l}`,
): Grapheme => ({
  id,
  letter: l,
  ipa,
  ...(name ? { letterName: name, nameAudioId: `letter-name.${l}` } : {}),
  soundAudioId,
  hebrewSoundHint: hint,
});
const slug = (text: string) => text.toLowerCase().replace(/[.?]/g, '').trim().replace(/\s+/g, '-');
const sentence = (text: string, tokens: (string | [string, 'plural'])[], hebrewMeaning: string) => {
  const s = slug(text);
  return {
    id: `s.${s}`,
    text,
    tokens: tokens.map((t) => (typeof t === 'string' ? { wordId: t } : { wordId: t[0], plural: true })),
    ...(text.endsWith('?') ? { end: '?' as const } : {}),
    hebrewMeaning,
    audioId: `sentence.${s}`,
  };
};

// ---------------------------------------------------------------- Unit 4: e
export const unit4: Unit = {
  id: 'unit-4',
  titleHe: 'שיעור 4',
  prerequisiteUnitIds: ['unit-3'],
  review: { graphemeIds: ['g.a', 'g.i'], wordIds: ['w.cat', 'w.pin'] },
  graphemes: [
    letter('g.e', 'e', '/ɛ/', 'צליל קצר כמו אֶ בעברית. האות נראית כמו חצי עיגול עם קו באמצע. אל תבלבלו עם הצליל אַ.', 'ee'),
  ],
  words: [
    pic('w.ten', 'ten', ['g.t', 'g.e', 'g.n'], 'emoji:🔟', 'עשר', '{w} זה המספר עשר, כמו עשר אצבעות בידיים.'),
    pic('w.pen', 'pen', ['g.p', 'g.e', 'g.n'], 'emoji:🖊️', 'עט', '{w} זה עט, כותבים בו במחברת בחדר.'),
    pic('w.net', 'net', ['g.n', 'g.e', 'g.t'], 'img.net', 'רשת', '{w} זו רשת, כמו רשת של דייגים שתופסת דגים.'),
    pic('w.peg', 'peg', ['g.p', 'g.e', 'g.g'], 'img.peg', 'וו / יתד', '{w} זה וו בקיר שתולים עליו מעיל או כובע.'),
    pic('w.men', 'men', ['g.m', 'g.e', 'g.n'], 'emoji:👥', 'אנשים (גברים)', '{w} פירושו כמה אנשים מבוגרים, למשל האבות בבית הכנסת.'),
    heart('w.a', 'a', 'a', 'אחד / איזשהו', '{w} היא מילה קטנה שבאה לפני דבר אחד, כמו "עט אחד". בעברית אין מילה כזאת. היא נשמעת כמו אֶ קצרה וחלשה. זו מילת לב: זוכרים אותה בעל פה.'),
  ],
  graphemeGroups: [['g.e']],
  spellingPracticeWordIds: ['w.pen', 'w.net'],
  sentences: [
    sentence('a pen.', ['w.a', 'w.pen'], 'עט (אחד).'),
    sentence('a cat sat.', ['w.a', 'w.cat', 'w.sat'], 'חתול (אחד) ישב.'),
    sentence('ten men sat.', ['w.ten', 'w.men', 'w.sat'], 'עשרה אנשים ישבו.'),
    sentence('a kid sat.', ['w.a', 'w.kid', 'w.sat'], 'ילד (אחד) ישב.'),
  ],
  blendDemosPerGroup: 2,
  sentenceBuildIds: ['s.a-cat-sat', 's.ten-men-sat'],
  assessment: {
    listening: ['w.net', 'w.men'],
    gpc: ['g.e', 'g.a'],
    decoding: ['w.ten', 'w.peg'],
    spelling: ['w.ten', 'w.peg'],
    sentences: ['s.a-pen', 's.a-kid-sat'],
  },
  notes: {
    goalHe: 'לשמוע, לקרוא ולכתוב את התנועה e (הצליל אֶ) במילים קצרות, ולהבחין בינה לבין a (אַ).',
    explanationHe:
      'באנגלית יש יותר צלילי תנועה מאשר בעברית, אבל רק 5 אותיות תנועה. במילים קצרות כמו pen, כל אות תנועה נשמעת בצליל קצר אחד; את שאר הצלילים נלמד בהמשך. כבר למדנו a (אַ), i (אִ) ו-o. היום: e, שנשמעת אֶ. ההבדל בין pen ל-pin הוא רק התנועה — ולכן מקשיבים טוב לאמצע המילה. וגם: המילה a היא "מילת לב". לפני דבר אחד אומרים a: a pen. בעברית אין מילה כזאת, ולכן קל לשכוח אותה.',
    phonicsActivityHe:
      'הדגמה: המורה אומר אֶ ומצביע על e. מחברים: p-e-n → pen, t-e-n → ten (אצבע לכל צליל, ואז מחליקים יד מתחת למילה). קריאה: הזוג pen / pin נבדל רק בתנועה — הילד קורא את שניהם ואומר איזו תנועה שמע. האזנה בעל פה (בלי לקרוא): המורה אומר sat / set, mat / met, והילד מצביע על כרטיס a או e. כתיבה: המורה אומר "net", הילד כותב על דף, צליל אחרי צליל, ובודק מול הכרטיס.',
    commonErrors: [
      { errorHe: 'קורא pen כמו "פִּין" (מבלבל e עם i).', feedbackHe: 'הצבע על e ואמור: "זו אֶ, כמו אֶ בעברית". השווה pen ← → pin, ובקש להגיד את שתיהן לאט.' },
      { errorHe: 'קורא e כ"אִי" (לפי שם האות ee).', feedbackHe: '"השם של האות הוא אִי, אבל במילים קצרות הצליל שלה אֶ". חזור לכפתור "הצליל של האות".' },
      { errorHe: 'משמיט את a במשפט ("pen" במקום "a pen").', feedbackHe: '"באנגלית לפני דבר אחד חייבים a". הראה: a pen = עט אחד.' },
    ],
    profiles: {
      age8: 'מתחילים עם השמע והתמונות; מחלקים את השיעור לשני חלקים (מילים ואות / משפטים). כתיבה באריחים בלבד, ומילה אחת על דף.',
      age10: 'השיעור כולו ברצף. אחרי השיעור: לכתוב על דף את ten, pen, net מהכתבה של המורה.',
      age13: 'להסביר את הכלל ישירות: "תנועה קצרה בין שני עיצורים". לבקש לקרוא את כל המשפטים בלי השמע, ולהמציא בעל פה משפט חדש עם a או ten.',
    },
  },
};

// ---------------------------------------------------------------- Unit 5: u
export const unit5: Unit = {
  id: 'unit-5',
  titleHe: 'שיעור 5',
  prerequisiteUnitIds: ['unit-4'],
  review: { graphemeIds: ['g.e', 'g.o'], wordIds: ['w.ten', 'w.pot'], sentenceIds: ['s.a-cat-sat'] },
  graphemes: [
    letter(
      'g.u',
      'u',
      '/ʌ/',
      'שימו לב: במילים האלה האות הזאת נשמעת כמו אַ קצרה ורפויה, לא כמו אוּ. הפה פתוח קצת והלשון רפויה, באמצע.',
      'you',
    ),
  ],
  words: [
    pic('w.cup', 'cup', ['g.c', 'g.u', 'g.p'], 'img.cup', 'כוס', '{w} זו כוס, למשל כוס מים או כוס תה.'),
    pic('w.sun', 'sun', ['g.s', 'g.u', 'g.n'], 'emoji:☀️', 'שמש', '{w} זו השמש שזורחת בבוקר.'),
    pic('w.nut', 'nut', ['g.n', 'g.u', 'g.t'], 'emoji:🥜', 'אגוז', '{w} זה אגוז, כמו אגוזים שאוכלים בט״ו בשבט.'),
    fn('w.cut', 'cut', ['g.c', 'g.u', 'g.t'], 'לחתוך', '{w} פירושו לחתוך, כמו שחותכים לחם בסכין.'),
    fn('w.up', 'up', ['g.u', 'g.p'], 'למעלה', '{w} פירושו למעלה. קמים למעלה, מרימים יד למעלה.'),
    heart('w.the', 'the', 'the', 'ה׳ הידיעה', '{w} היא כמו ה׳ הידיעה בעברית: "השמש", "הכוס". באנגלית היא מילה נפרדת שבאה לפני המילה. זו מילת לב: זוכרים אותה בעל פה.'),
  ],
  graphemeGroups: [['g.u']],
  spellingPracticeWordIds: ['w.cup', 'w.up'],
  sentences: [
    sentence('the cat sat up.', ['w.the', 'w.cat', 'w.sat', 'w.up'], 'החתול התיישב (זקוף).'),
    sentence('the men cut nuts.', ['w.the', 'w.men', 'w.cut', ['w.nut', 'plural']], 'האנשים חותכים אגוזים.'),
    sentence('ten cups.', ['w.ten', ['w.cup', 'plural']], 'עשר כוסות.'),
    sentence('the men sat up.', ['w.the', 'w.men', 'w.sat', 'w.up'], 'האנשים התיישבו (זקוף).'),
  ],
  blendDemosPerGroup: 2,
  sentenceBuildIds: ['s.the-cat-sat-up', 's.the-men-cut-nuts'],
  assessment: {
    listening: ['w.sun', 'w.nut'],
    gpc: ['g.u', 'g.e'],
    decoding: ['w.cup', 'w.sun'],
    spelling: ['w.sun', 'w.cut'],
    sentences: ['s.ten-cups', 's.the-men-sat-up'],
  },
  notes: {
    goalHe: 'לקרוא ולכתוב את התנועה u כצליל אַ קצר (cup, sun), ולהשתמש במילה the.',
    explanationHe:
      'דוברי עברית רגילים לחשוב ש-u זה "אוּ" (כמו ו). במילים קצרות באנגלית, u נשמעת כמו אַ קצרה ורפויה: cup, sun, nut. זה ההבדל בין cup לבין cap. ועוד: כשיש יותר מאחד מוסיפים s בסוף — cups, nuts (כאן ה-s נשמעת ס). ועוד: the היא ה׳ הידיעה, אבל באנגלית היא מילה נפרדת: the sun = השמש. זו מילת לב — האותיות שלה לא נקראות לפי הכללים שלמדנו, ולכן זוכרים אותה כמילה שלמה.',
    phonicsActivityHe:
      'הדגמה: המורה אומר אַ רפויה ומצביע על u ("לא אוּ!"). מחברים: c-u-p → cup, s-u-n → sun. קריאת זוגות: cup / cap, nut / net — הילד מצביע על התנועה ואומר אותה. כתיבה: המורה אומר "up", הילד כותב. משחק: "the" על כרטיס אדום (מילת לב) — מניחים אותו לפני כרטיסי מילים: the sun, the cup. רבים: מניחים כרטיס s אחרי cup ← cups, ושואלים: כמה כוסות?',
    commonErrors: [
      { errorHe: 'קורא cup כ"קוּפּ" (u כמו ו).', feedbackHe: '"באנגלית, במילה קצרה, u נשמעת אַ". השמע את הצליל שוב והשווה ל-cap.' },
      { errorHe: 'מבלבל בין cup ל-cap בהקשבה.', feedbackHe: 'זה קשה לדוברי עברית (שתי התנועות נשמעות לנו כמו "אַ"). הקשיבו לזוג כמה פעמים; ב-u הפה פחות פתוח והלשון רפויה (השערה — לבדוק עם הילדים).' },
      { errorHe: 'מנסה לפרק את the לצלילים (ת-ה-אֶ).', feedbackHe: '"זו מילת לב — לא מפרקים אותה. זוכרים אותה שלמה: the."' },
    ],
    profiles: {
      age8: 'הרבה האזנה לזוגות (cup/cap) לפני הקריאה. משחק כרטיס the לפני כל מילה. אפשר לחזור על השיעור פעמיים ביומיים.',
      age10: 'השיעור ברצף; אחריו כתיבה על דף של sun, cup, up, nut.',
      age13: 'להשוות במפורש: ו בעברית ≠ u באנגלית (ברוב המילים הקצרות). לקרוא את the men cut nuts בלי עזרה ולהסביר את ה-s בסוף.',
    },
  },
};

// ---------------------------------------------------------------- Unit 6: h, b
export const unit6: Unit = {
  id: 'unit-6',
  titleHe: 'שיעור 6',
  prerequisiteUnitIds: ['unit-5'],
  review: { graphemeIds: ['g.u', 'g.p'], wordIds: ['w.sun', 'w.men'], sentenceIds: ['s.the-cat-sat-up'] },
  graphemes: [
    letter('g.h', 'h', '/h/', 'כמו ה בתחילת מילה: נשיפה קטנה של אוויר. באנגלית שומעים אותה ברור.', 'aitch'),
    letter('g.b', 'b', '/b/', 'כמו בּ (עם דגש), בלי "אֶ" אחריה. היזהרו לא להפוך אותה לפ.', 'bee'),
  ],
  words: [
    pic('w.hat', 'hat', ['g.h', 'g.a', 'g.t'], 'img.hat', 'כובע', '{w} זה כובע, כמו הכובע השחור של אבא.'),
    pic('w.bed', 'bed', ['g.b', 'g.e', 'g.d'], 'emoji:🛏️', 'מיטה', '{w} זו מיטה. בלילה, אחרי קריאת שמע, הולכים לישון במיטה.'),
    pic('w.bag', 'bag', ['g.b', 'g.a', 'g.g'], 'emoji:🎒', 'תיק', '{w} זה תיק, כמו התיק שלוקחים לחיידר.'),
    fn('w.hot', 'hot', ['g.h', 'g.o', 'g.t'], 'חם', '{w} פירושו חם, כמו תה חם או חמין בשבת.'),
    fn('w.big', 'big', ['g.b', 'g.i', 'g.g'], 'גדול', '{w} פירושו גדול.'),
    heart('w.is', 'is', 'is', 'הוא / היא / נמצא', 'בעברית אומרים "השמש חמה". באנגלית חייבים להוסיף מילה באמצע: {w}. היא מחברת בין הדבר לבין מה שאומרים עליו. האות האחרונה נשמעת כאן כמו ז. זו מילת לב.'),
  ],
  graphemeGroups: [['g.h'], ['g.b']],
  spellingPracticeWordIds: ['w.hat', 'w.big'],
  sentences: [
    sentence('the hat is big.', ['w.the', 'w.hat', 'w.is', 'w.big'], 'הכובע גדול.'),
    sentence('the sun is hot.', ['w.the', 'w.sun', 'w.is', 'w.hot'], 'השמש חמה.'),
    sentence('the bag is big.', ['w.the', 'w.bag', 'w.is', 'w.big'], 'התיק גדול.'),
    sentence('the kid is sad.', ['w.the', 'w.kid', 'w.is', 'w.sad'], 'הילד עצוב.'),
  ],
  blendDemosPerGroup: 2,
  sentenceBuildIds: ['s.the-sun-is-hot', 's.the-hat-is-big'],
  assessment: {
    listening: ['w.bed', 'w.bag'],
    gpc: ['g.h', 'g.b', 'g.p'],
    decoding: ['w.hat', 'w.bed'],
    spelling: ['w.bed', 'w.hot'],
    sentences: ['s.the-bag-is-big', 's.the-kid-is-sad'],
  },
  notes: {
    goalHe: 'לקרוא ולכתוב מילים עם h ו-b, ולקרוא משפט שלם עם is ("הכובע גדול").',
    explanationHe:
      'שתי אותיות חדשות שיש להן צלילים מוכרים מעברית: h = ה, b = בּ. החידוש הגדול הוא המשפט: בעברית אומרים "השמש חמה" בלי פועל באמצע. באנגלית חייבים is: the sun is hot. זה לא תרגום מילה במילה — זו הדרך שבה האנגלית בונה משפט. המילה is היא מילת לב (ה-s נשמעת כמו ז).',
    phonicsActivityHe:
      'הדגמה: נשיפה על כף היד ל-h; "בּ" קצרה עם שפתיים סגורות ל-b. מחברים: h-a-t, b-e-d, b-i-g. קריאת זוגות שנבדלים באות אחת: big / dig, hot / pot. כתיבה: הכתבה hot, bed. בניית משפט: כרטיסים the / sun / is / hot — הילד מסדר ואומר.',
    commonErrors: [
      { errorHe: 'כותב או שומע b כ-p (bed → "ped").', feedbackHe: 'b עם קול (שימו יד על הגרון — רועד), p בלי קול. השמע שוב את שתיהן (השערה — לבדוק עם הילדים).' },
      { errorHe: 'מתבלבל בין b ל-d בקריאה.', feedbackHe: 'בלבול צורני נפוץ אצל מתחילים. הראה: b = קו ואז בטן; d = בטן ואז קו. קרא שוב לאט.' },
      { errorHe: 'בונה "the sun hot" בלי is.', feedbackHe: '"בעברית אפשר בלי, באנגלית חייבים is באמצע". קרא בקול את המשפט השלם.' },
    ],
    profiles: {
      age8: 'שתי אותיות: אפשר ללמד h ביום אחד ו-b ביום הבא (השיעור שומר את המקום). הרבה בניית משפטים בכרטיסים.',
      age10: 'השיעור ברצף. אחריו: לכתוב שני משפטים מהשיעור על דף.',
      age13: 'לדון בהבדל המבני (משפט שמני בעברית מול is באנגלית). אתגר: לבנות בעל פה משפטים חדשים מהמילים הידועות (the cup is hot).',
    },
  },
};

// ---------------------------------------------------------------- Unit 7: r, f
export const unit7: Unit = {
  id: 'unit-7',
  titleHe: 'שיעור 7',
  prerequisiteUnitIds: ['unit-6'],
  review: { graphemeIds: ['g.h', 'g.b'], wordIds: ['w.bed', 'w.cup'], sentenceIds: ['s.the-sun-is-hot'] },
  graphemes: [
    letter(
      'g.r',
      'r',
      '/ɹ/',
      'זו לא ר גרונית. הלשון מתקפלת קצת אחורה ולא נוגעת בשום מקום, והשפתיים קצת עגולות.',
      'ar',
    ),
    letter('g.f', 'f', '/f/', 'כמו פ רפה (בלי דגש): השיניים העליונות נוגעות בשפה התחתונה ונושפים.', 'ef'),
  ],
  words: [
    pic('w.red', 'red', ['g.r', 'g.e', 'g.d'], 'emoji:🟥', 'אדום', '{w} פירושו אדום, כמו צבע של תפוח אדום.'),
    pic('w.rod', 'rod', ['g.r', 'g.o', 'g.d'], 'emoji:🎣', 'חכה / מוט', '{w} זה מוט ארוך, כמו חכה לדיג.'),
    pic('w.fig', 'fig', ['g.f', 'g.i', 'g.g'], 'img.fig', 'תאנה', '{w} זו תאנה, אחד משבעת המינים שנשתבחה בהם ארץ ישראל.'),
    fn('w.run', 'run', ['g.r', 'g.u', 'g.n'], 'לרוץ', '{w} פירושו לרוץ, כמו לרוץ הביתה מהחיידר.'),
    heart('w.i', 'I', 'I', 'אני', '{w} פירושה "אני". כותבים אותה תמיד באות גדולה, גם באמצע משפט. זו מילת לב.'),
  ],
  graphemeGroups: [['g.r'], ['g.f']],
  spellingPracticeWordIds: ['w.red', 'w.fig'],
  sentences: [
    sentence('I run.', ['w.i', 'w.run'], 'אני רץ.'),
    sentence('I dig.', ['w.i', 'w.dig'], 'אני חופר.'),
    sentence('the cap is red.', ['w.the', 'w.cap', 'w.is', 'w.red'], 'הכובע (מצחייה) אדום.'),
    sentence('the fig is big.', ['w.the', 'w.fig', 'w.is', 'w.big'], 'התאנה גדולה.'),
  ],
  blendDemosPerGroup: 2,
  sentenceBuildIds: ['s.i-run', 's.the-cap-is-red'],
  assessment: {
    listening: ['w.rod', 'w.fig'],
    gpc: ['g.r', 'g.f'],
    decoding: ['w.red', 'w.fig'],
    spelling: ['w.rod', 'w.run'],
    sentences: ['s.the-fig-is-big', 's.i-dig'],
  },
  notes: {
    goalHe: 'לקרוא ולכתוב מילים עם r ו-f, ולספר על עצמי במשפט קצר עם I ("אני").',
    explanationHe:
      'f קלה לדוברי עברית: זו פ רפה. r שונה מהר העברית: הלשון לא רוטטת ולא נוגעת בגרון. אפשר לקרוא מילים עם r גם אם ההגייה עוד לא מושלמת — האפליקציה לא בודקת הגייה, והמורה מדגים. המילה I (אני) תמיד באות גדולה. באנגלית "אני רץ" = I run: קודם מי, אחר כך מה הוא עושה.',
    phonicsActivityHe:
      'הדגמה: f מול המראה (שיניים על השפה). r: לומר "אֶר" בלי לגעת בגרון. מחברים: r-e-d, f-i-g, r-u-n. קריאה: red / rod / run — מה ההבדל? (התנועה). כתיבה: הכתבה red, rod. משחק תנועה: המורה מראה כרטיס I run / I dig / I sit — הילד קורא ומבצע (רץ במקום, "חופר", יושב).',
    commonErrors: [
      { errorHe: 'אומר ר גרונית.', feedbackHe: 'זה בסדר לקריאה. הדגם שוב את ה-r האנגלית; אל תעצור את הקריאה בגלל הגייה.' },
      { errorHe: 'כותב f כ-p, כמו פ/פּ בעברית (אותה אות עם דגש ובלי).', feedbackHe: '"בעברית אותה אות עם ובלי דגש; באנגלית אלה שתי אותיות שונות: p = פּ, f = פ."' },
      { errorHe: 'כותב i קטנה במקום I.', feedbackHe: '"המילה אני תמיד באות גדולה." הראה את הכרטיס.' },
    ],
    profiles: {
      age8: 'להתחיל ממשחק התנועה (I run). r: לא לדרוש הגייה מדויקת.',
      age10: 'השיעור ברצף. אחריו: לכתוב 3 משפטים "I ..." מהמילים הידועות (I sit, I dig, I run).',
      age13: 'להסביר את ההבדל הפיזיולוגי של r, ואת f/p כשתי אותיות מול פ/פּ. אתגר: לקרוא את כל משפטי השיעורים 4–7 ברצף.',
    },
  },
};

// ---------------------------------------------------------------- Unit 8: l, ll
export const unit8: Unit = {
  id: 'unit-8',
  titleHe: 'שיעור 8',
  prerequisiteUnitIds: ['unit-7'],
  review: { graphemeIds: ['g.r', 'g.f'], wordIds: ['w.red', 'w.hat'], sentenceIds: ['s.i-run'] },
  graphemes: [
    letter('g.l', 'l', '/l/', 'כמו ל בעברית. קצה הלשון נוגע מאחורי השיניים העליונות.', 'el'),
    letter(
      'g.ll',
      'll',
      '/l/',
      'שתי אותיות, צליל אחד: ל. בסוף מילה קצרה, אחרי תנועה קצרה, כותבים בדרך כלל שתיים.',
      undefined,
      'phoneme.l',
    ),
  ],
  words: [
    pic('w.lid', 'lid', ['g.l', 'g.i', 'g.d'], 'img.lid', 'מכסה', '{w} זה מכסה, כמו המכסה של הסיר.'),
    pic('w.hill', 'hill', ['g.h', 'g.i', 'g.ll'], 'img.hill', 'גבעה / הר קטן', '{w} זו גבעה, הר קטן.'),
    pic('w.pill', 'pill', ['g.p', 'g.i', 'g.ll'], 'emoji:💊', 'כדור (תרופה)', '{w} זה כדור של תרופה, שנותנים כשחולים.'),
    fn('w.in', 'in', ['g.i', 'g.n'], 'בתוך / ב־', '{w} פירושו בתוך. העט בתוך הכוס.'),
    fn('w.on', 'on', ['g.o', 'g.n'], 'על', '{w} פירושו על. הכובע על המיטה.'),
  ],
  graphemeGroups: [['g.l'], ['g.ll']],
  spellingPracticeWordIds: ['w.lid', 'w.in'],
  sentences: [
    sentence('the pen is in the cup.', ['w.the', 'w.pen', 'w.is', 'w.in', 'w.the', 'w.cup'], 'העט בתוך הכוס.'),
    sentence('the hat is on the bed.', ['w.the', 'w.hat', 'w.is', 'w.on', 'w.the', 'w.bed'], 'הכובע על המיטה.'),
    sentence('the kid is on the hill.', ['w.the', 'w.kid', 'w.is', 'w.on', 'w.the', 'w.hill'], 'הילד על הגבעה.'),
    sentence('the lid is on the pot.', ['w.the', 'w.lid', 'w.is', 'w.on', 'w.the', 'w.pot'], 'המכסה על הסיר.'),
  ],
  blendDemosPerGroup: 2,
  sentenceBuildIds: ['s.the-pen-is-in-the-cup', 's.the-kid-is-on-the-hill'],
  assessment: {
    listening: ['w.pill', 'w.hill'],
    gpc: ['g.l', 'g.r'],
    decoding: ['w.lid', 'w.pill'],
    spelling: ['w.hill', 'w.pill'],
    sentences: ['s.the-hat-is-on-the-bed', 's.the-lid-is-on-the-pot'],
  },
  notes: {
    goalHe: 'לקרוא ולכתוב l ו-ll, ולהבין משפט עם in (בתוך) ו-on (על).',
    explanationHe:
      'l = ל. החידוש: לפעמים כותבים שתי אותיות l ושומעים צליל אחד — hill. זה קורה בסוף מילה קצרה אחרי תנועה קצרה. זה הכלל הראשון שלנו על "כתיב": אנחנו לא שומעים את ההבדל, אבל כותבים אותו. ומשפטים: בעברית "ב־" נדבקת למילה (בכוס); באנגלית in היא מילה נפרדת: in the cup.',
    phonicsActivityHe:
      'הדגמה: l עם לשון מאחורי השיניים. מחברים: l-i-d, h-i-ll, p-i-ll (ll על אריח אחד!). קריאה: מיון כרטיסים — מילים שמסתיימות ב-ll (hill, pill) ומילים שמתחילות ב-l (lid). כתיבה: הכתבה hill, pill — לבדוק שיש שתיים. משחק מקום: עט וכוס אמיתיים; המורה קורא the pen is in the cup / on the cup והילד מסדר.',
    commonErrors: [
      { errorHe: 'כותב hil עם l אחת.', feedbackHe: '"בסוף מילה קצרה כמו hill כותבים שתיים — ll." הראה את האריח ll.' },
      { errorHe: 'קורא ll כשני צלילי ל ("היל-ל").', feedbackHe: '"שתי אותיות, צליל אחד." השמע שוב את hill.' },
      { errorHe: 'מחליף in ו-on.', feedbackHe: 'הדגם עם חפצים: in = בתוך, on = על. קרא שוב את המשפט.' },
    ],
    profiles: {
      age8: 'המשחק עם חפצים אמיתיים (in/on) הוא העיקר. כתיבה של hill באריחים.',
      age10: 'השיעור ברצף. אחריו: לצייר ולכתוב משפט אחד עם on.',
      age13: 'להציג את כלל ה-ll במפורש (מילה קצרה + תנועה קצרה + ל בסוף = ll). אתגר: לבנות 3 משפטי מיקום חדשים בכתב.',
    },
  },
};

// ---------------------------------------------------------------- Unit 9: ck
export const unit9: Unit = {
  id: 'unit-9',
  titleHe: 'שיעור 9',
  prerequisiteUnitIds: ['unit-8'],
  review: { graphemeIds: ['g.ll', 'g.c'], wordIds: ['w.lid', 'w.bag'], sentenceIds: ['s.the-pen-is-in-the-cup'] },
  graphemes: [
    letter(
      'g.ck',
      'ck',
      '/k/',
      'שתי אותיות, צליל אחד: ק. כותבים אותן בסוף מילה קצרה, מיד אחרי תנועה קצרה.',
      undefined,
      'phoneme.k',
    ),
  ],
  words: [
    pic('w.sock', 'sock', ['g.s', 'g.o', 'g.ck'], 'emoji:🧦', 'גרב', '{w} זה גרב. לובשים גרביים בבוקר.'),
    pic('w.duck', 'duck', ['g.d', 'g.u', 'g.ck'], 'emoji:🦆', 'ברווז', '{w} זה ברווז, עוף ששוחה באגם.'),
    pic('w.rock', 'rock', ['g.r', 'g.o', 'g.ck'], 'img.rock', 'סלע / אבן', '{w} זה סלע, אבן גדולה.'),
    pic('w.lock', 'lock', ['g.l', 'g.o', 'g.ck'], 'emoji:🔒', 'מנעול', '{w} זה מנעול, סוגרים בו את הדלת.'),
    heart('w.his', 'his', 'his', 'שלו', '{w} פירושה "שלו". באנגלית היא באה לפני הדבר: בעברית "התיק שלו", באנגלית קודם "שלו" ואחר כך "תיק". האות האחרונה נשמעת כמו ז. זו מילת לב.'),
  ],
  graphemeGroups: [['g.ck']],
  spellingPracticeWordIds: ['w.sock', 'w.duck'],
  sentences: [
    sentence('his sock is red.', ['w.his', 'w.sock', 'w.is', 'w.red'], 'הגרב שלו אדום.'),
    sentence('the duck is on the rock.', ['w.the', 'w.duck', 'w.is', 'w.on', 'w.the', 'w.rock'], 'הברווז על הסלע.'),
    sentence('his bag is big.', ['w.his', 'w.bag', 'w.is', 'w.big'], 'התיק שלו גדול.'),
    sentence('the lock is on the bag.', ['w.the', 'w.lock', 'w.is', 'w.on', 'w.the', 'w.bag'], 'המנעול על התיק.'),
  ],
  blendDemosPerGroup: 2,
  sentenceBuildIds: ['s.his-sock-is-red', 's.the-duck-is-on-the-rock'],
  assessment: {
    listening: ['w.duck', 'w.lock'],
    gpc: ['g.ck', 'g.ll'],
    decoding: ['w.rock', 'w.lock'],
    spelling: ['w.rock', 'w.lock'],
    sentences: ['s.his-bag-is-big', 's.the-lock-is-on-the-bag'],
  },
  notes: {
    goalHe: 'לקרוא ולכתוב ck בסוף מילה (sock, duck), ולהשתמש ב-his ("שלו").',
    explanationHe:
      'כבר יש לנו שתי אותיות לצליל ק: c ו-k. עכשיו שלישית: ck — שתי אותיות יחד, צליל אחד. כותבים ck בסוף מילה קצרה מיד אחרי תנועה קצרה (sock, duck), בדיוק כמו ll. כך האנגלית "שומרת" על התנועה הקצרה. ובמשפט: his bag = התיק שלו — הסדר הפוך מעברית.',
    phonicsActivityHe:
      'הדגמה: המורה כותב sock ומקיף את ck: "שתיים, צליל אחד". מחברים: s-o-ck, d-u-ck, r-o-ck, l-o-ck (ck על אריח אחד). מיון: איפה שומעים ק — בהתחלה (cat, kid) או בסוף (sock)? בהתחלה c/k, בסוף ck. כתיבה: הכתבה rock, lock. קריאה: לקרוא את his bag is big ולהצביע על הילד שהתיק שלו.',
    commonErrors: [
      { errorHe: 'כותב sok או soc.', feedbackHe: '"ק בסוף מילה קצרה אחרי תנועה קצרה = ck." זה כתיב, לא שמיעה — הקריאה (sok) נשמעת אותו דבר.' },
      { errorHe: 'אומר "התיק his" (סדר עברי).', feedbackHe: '"באנגלית קודם his ואחר כך הדבר: his bag." בנה שוב מהאריחים.' },
      { errorHe: 'קורא his עם ס.', feedbackHe: 'הפענוח נכון; רק ההגייה שונה — במילה הזאת s נשמעת ז. זו מילת לב, ולכן זוכרים אותה שלמה.' },
    ],
    profiles: {
      age8: 'מיון ההתחלה/סוף בכרטיסים, ומשחק his עם חפצים של אחים (בעדינות, בלי להתווכח מי של מי).',
      age10: 'השיעור ברצף. אחריו: כתיבת 4 המילים החדשות מהכתבה.',
      age13: 'להשוות את כל דרכי הכתיבה של ק (c, k, ck) ולנסח את הכלל בעצמו. אתגר: לכתוב משפט שלם מהכתבה.',
    },
  },
};

// ---------------------------------------------------------------- Unit 10: sh
export const unit10: Unit = {
  id: 'unit-10',
  hebrewHelp: 'onRequest',
  titleHe: 'שיעור 10',
  prerequisiteUnitIds: ['unit-9'],
  review: { graphemeIds: ['g.ck', 'g.h'], wordIds: ['w.duck', 'w.pill'], sentenceIds: ['s.his-sock-is-red'] },
  graphemes: [
    letter('g.sh', 'sh', '/ʃ/', 'שתי אותיות, צליל אחד: ש (שין), כמו בהתחלה של המילה שבת. לא ס ולא ה.', undefined),
  ],
  words: [
    pic('w.ship', 'ship', ['g.sh', 'g.i', 'g.p'], 'emoji:🚢', 'ספינה / אונייה', '{w} זו אונייה גדולה ששטה בים.'),
    pic('w.shop', 'shop', ['g.sh', 'g.o', 'g.p'], 'emoji:🏪', 'חנות', '{w} זו חנות, כמו המכולת בשכונה.'),
    pic('w.fish', 'fish', ['g.f', 'g.i', 'g.sh'], 'emoji:🐟', 'דג', '{w} זה דג. בשבת אוכלים דגים.'),
    pic('w.dish', 'dish', ['g.d', 'g.i', 'g.sh'], 'emoji:🍽️', 'צלחת / מנה', '{w} זו צלחת, שמים עליה את האוכל.'),
    fn('w.shut', 'shut', ['g.sh', 'g.u', 'g.t'], 'לסגור', '{w} פירושו לסגור, כמו לסגור את הדלת.'),
    heart('w.and', 'and', 'and', 'ו־ / וגם', '{w} פירושה "וגם". בעברית ו׳ נדבקת למילה; באנגלית {w} היא מילה נפרדת. זו מילת לב: הסוף שלה (שני עיצורים יחד) עוד לא נלמד, ולכן זוכרים אותה שלמה.'),
  ],
  graphemeGroups: [['g.sh']],
  spellingPracticeWordIds: ['w.ship', 'w.dish'],
  sentences: [
    sentence('the fish is on the dish.', ['w.the', 'w.fish', 'w.is', 'w.on', 'w.the', 'w.dish'], 'הדג על הצלחת.'),
    sentence('shut the shop.', ['w.shut', 'w.the', 'w.shop'], 'סגור את החנות.'),
    sentence('a ship and a duck.', ['w.a', 'w.ship', 'w.and', 'w.a', 'w.duck'], 'אונייה וברווז.'),
    sentence('fish and nuts.', ['w.fish', 'w.and', ['w.nut', 'plural']], 'דגים ואגוזים.'),
  ],
  blendDemosPerGroup: 2,
  sentenceBuildIds: ['s.shut-the-shop', 's.the-fish-is-on-the-dish'],
  assessment: {
    listening: ['w.shop', 'w.dish'],
    gpc: ['g.sh', 'g.s'],
    decoding: ['w.ship', 'w.fish'],
    spelling: ['w.fish', 'w.shop'],
    sentences: ['s.a-ship-and-a-duck', 's.fish-and-nuts'],
  },
  notes: {
    goalHe: 'לקרוא ולכתוב sh (ש) בתחילת מילה ובסופה, ולחבר שני דברים עם and.',
    explanationHe:
      'באנגלית אין אות לצליל ש. במקום זה כותבים שתי אותיות: s ו-h יחד = sh. כשרואים sh לא אומרים "ס" ואחר כך "ה", אלא צליל אחד: ש. זה עובד בהתחלה (ship) ובסוף (fish). and פירושה ו׳ — אבל באנגלית היא מילה שלמה ונפרדת, ומילת לב.',
    phonicsActivityHe:
      'הדגמה: "שששש" (כמו להשקיט), ומקיפים sh. השוואה: s (ס) / sh (ש) / h (ה). מחברים: sh-i-p, f-i-sh, sh-u-t. קריאה: מיון כרטיסים — מילים עם s (sat, sun, sock) מול מילים עם sh (ship, shop, shut). כתיבה: הכתבה fish, shop (sh על אריח אחד, ואז על דף בשתי אותיות). משחק שבת: "על השולחן בשבת" — fish and ... (nuts? cups?) — הילד בונה צירופים.',
    commonErrors: [
      { errorHe: 'קורא ship כ"ס-היפ".', feedbackHe: '"s ו-h יחד = ש, צליל אחד." כסה את שאר המילה והראה sh.' },
      { errorHe: 'כותב fis או fih.', feedbackHe: '"ש באנגלית = שתי אותיות: sh."' },
      { errorHe: 'קורא and צמוד למילה הבאה, או מנסה לפרק אותה לצלילים.', feedbackHe: '"באנגלית and היא מילה נפרדת — מילת לב שזוכרים שלמה." בנה שוב מהאריחים.' },
    ],
    profiles: {
      age8: 'הרבה "שששש" ומשחק מיון s/sh. משחק השולחן של שבת.',
      age10: 'השיעור ברצף. אחריו: לכתוב רשימת "מה יש בחנות" עם and (fish and nuts, cups and nuts).',
      age13: 'להסביר את רעיון הדיגרף (שתי אותיות = צליל) ולחזות: איך יכתבו את צ׳ ואת ת׳? (השיעורים הבאים). אתגר: לקרוא את כל משפטי 8–10 בלי עזרה.',
    },
  },
};

// ---------------------------------------------------------------- Unit 11: ch
export const unit11: Unit = {
  id: 'unit-11',
  hebrewHelp: 'onRequest',
  titleHe: 'שיעור 11',
  prerequisiteUnitIds: ['unit-10'],
  review: { graphemeIds: ['g.sh', 'g.ll'], wordIds: ['w.fish', 'w.rock'], sentenceIds: ['s.shut-the-shop'] },
  graphemes: [
    letter('g.ch', 'ch', '/tʃ/', 'שתי אותיות, צליל אחד: צ׳ — כמו בהתחלה של המילה צ׳ולנט. לא כ ולא ח.', undefined),
  ],
  words: [
    pic('w.chick', 'chick', ['g.ch', 'g.i', 'g.ck'], 'emoji:🐥', 'אפרוח', '{w} זה אפרוח, תרנגולת קטנה.'),
    pic('w.chin', 'chin', ['g.ch', 'g.i', 'g.n'], 'img.chin', 'סנטר', '{w} זה הסנטר, החלק התחתון של הפנים.'),
    fn('w.chop', 'chop', ['g.ch', 'g.o', 'g.p'], 'לקצוץ', '{w} פירושו לקצוץ לחתיכות קטנות, כמו ירקות לסלט.'),
    fn('w.check', 'check', ['g.ch', 'g.e', 'g.ck'], 'לבדוק', '{w} פירושו לבדוק. בודקים שהכול בתיק לפני שיוצאים.'),
    fn('w.not', 'not', ['g.n', 'g.o', 'g.t'], 'לא', '{w} פירושו "לא" בתוך משפט: לא חם, לא גדול.'),
    fn('w.it', 'it', ['g.i', 'g.t'], 'זה / זאת (לדבר)', '{w} פירושו "זה" או "היא" כשמדברים על חפץ או דבר, לא על אדם.'),
  ],
  graphemeGroups: [['g.ch']],
  spellingPracticeWordIds: ['w.chop', 'w.not'],
  sentences: [
    sentence('it is not hot.', ['w.it', 'w.is', 'w.not', 'w.hot'], 'זה לא חם.'),
    sentence('the chick is not big.', ['w.the', 'w.chick', 'w.is', 'w.not', 'w.big'], 'האפרוח לא גדול.'),
    sentence('chop the nuts.', ['w.chop', 'w.the', ['w.nut', 'plural']], 'קצוץ את האגוזים.'),
    sentence('check his bag.', ['w.check', 'w.his', 'w.bag'], 'בדוק את התיק שלו.'),
  ],
  blendDemosPerGroup: 2,
  sentenceBuildIds: ['s.it-is-not-hot', 's.check-his-bag'],
  assessment: {
    listening: ['w.chick', 'w.chin'],
    gpc: ['g.ch', 'g.sh'],
    decoding: ['w.chin', 'w.chick'],
    spelling: ['w.chin', 'w.check'],
    sentences: ['s.the-chick-is-not-big', 's.chop-the-nuts'],
  },
  notes: {
    goalHe: 'לקרוא ולכתוב ch (צ׳), ולהבין משפט שלילה עם not.',
    explanationHe:
      'ch זה עוד "זוג" של שתי אותיות לצליל אחד: צ׳ (כמו צ׳ולנט). הזהרו: בעברית ח נכתבת לפעמים ch באותיות לועזיות — אבל באנגלית ch = צ׳. שלילה: בעברית "לא" באה לפני התואר: "לא חם". באנגלית not באה אחרי is: it is not hot. המילה it פירושה "זה" לדבר, לא לאדם.',
    phonicsActivityHe:
      'הדגמה: "צ׳" קצרה ומקיפים ch. השוואה בכרטיסים: sh (ש) / ch (צ׳). מחברים: ch-i-ck (שני זוגות במילה אחת!), ch-i-n, ch-o-p. כתיבה: הכתבה chick, check. משחק "נכון / לא נכון": המורה מראה תמונה (שמש) וקורא the sun is not hot — הילד אומר נכון / לא נכון ומתקן.',
    commonErrors: [
      { errorHe: 'קורא ch כמו ח ("חיק").', feedbackHe: '"באנגלית ch = צ׳, כמו צ׳ולנט." השמע את הצליל.' },
      { errorHe: 'מבלבל sh ו-ch.', feedbackHe: 'ש ארוכה ורכה (שששש); צ׳ קצרה ו"קופצת". השווה shop / chop בקול.' },
      { errorHe: 'בונה "it not is hot".', feedbackHe: '"קודם is ואחר כך not: it is not." בנה שוב.' },
    ],
    profiles: {
      age8: 'משחק "נכון / לא נכון" עם תמונות. chick (אפרוח) מתאים במיוחד.',
      age10: 'השיעור ברצף. אחריו: לכתוב שני משפטי שלילה על דברים בבית.',
      age13: 'להשוות את מבנה השלילה לעברית בצורה מפורשת. אתגר: להפוך לשליליים בעל פה את המשפטים עם is מהשיעורים הקודמים (the sun is hot ← the sun is not hot). משפטים בלי is (I run) צריכים מבנה אחר שעוד לא נלמד.',
    },
  },
};

// ---------------------------------------------------------------- Unit 12: th
export const unit12: Unit = {
  id: 'unit-12',
  hebrewHelp: 'onRequest',
  titleHe: 'שיעור 12',
  prerequisiteUnitIds: ['unit-11'],
  review: { graphemeIds: ['g.ch', 'g.f'], wordIds: ['w.chick', 'w.ship'], sentenceIds: ['s.it-is-not-hot'] },
  graphemes: [
    letter(
      'g.th',
      'th',
      '/θ/',
      'צליל שאין בעברית: שמים את קצה הלשון בין השיניים ונושפים. לא ס, לא ת ולא פ. בשתי מילות הלב של השיעור הלשון באותו מקום, אבל עם קול מזמזם.',
      undefined,
    ),
  ],
  words: [
    pic('w.bath', 'bath', ['g.b', 'g.a', 'g.th'], 'emoji:🛁', 'אמבטיה', '{w} זו אמבטיה. מתרחצים לכבוד שבת.'),
    pic('w.math', 'math', ['g.m', 'g.a', 'g.th'], 'emoji:🧮', 'חשבון', '{w} זה חשבון: לספור, לחבר ולחסר.'),
    heart('w.this', 'this', 'this', 'זה / הזה (קרוב)', '{w} פירושה "זה" על משהו קרוב אליי. כאן הצליל של שתי האותיות הראשונות מזמזם (עם קול). זו מילת לב.'),
    heart('w.that', 'that', 'that', 'ההוא / ההיא (רחוק)', '{w} פירושה "ההוא" על משהו רחוק ממני. גם כאן הצליל הראשון מזמזם. זו מילת לב.'),
    fn('w.thin', 'thin', ['g.th', 'g.i', 'g.n'], 'דק', '{w} פירושו דק, כמו דף דק.'),
    fn('w.thick', 'thick', ['g.th', 'g.i', 'g.ck'], 'עבה', '{w} פירושו עבה, כמו ספר עבה.'),
  ],
  graphemeGroups: [['g.th']],
  spellingPracticeWordIds: ['w.thin', 'w.math'],
  sentences: [
    sentence('this is a bath.', ['w.this', 'w.is', 'w.a', 'w.bath'], 'זו אמבטיה.'),
    sentence('that ship is big.', ['w.that', 'w.ship', 'w.is', 'w.big'], 'האונייה ההיא גדולה.'),
    sentence('this pen is thin.', ['w.this', 'w.pen', 'w.is', 'w.thin'], 'העט הזה דק.'),
    sentence('the lid is thick.', ['w.the', 'w.lid', 'w.is', 'w.thick'], 'המכסה עבה.'),
  ],
  blendDemosPerGroup: 2,
  sentenceBuildIds: ['s.this-is-a-bath', 's.that-ship-is-big'],
  assessment: {
    listening: ['w.bath', 'w.math'],
    gpc: ['g.th', 'g.f'],
    decoding: ['w.bath', 'w.math'],
    spelling: ['w.bath', 'w.thick'],
    sentences: ['s.this-pen-is-thin', 's.the-lid-is-thick'],
  },
  notes: {
    goalHe: 'לקרוא ולכתוב th, להפיק את הצליל עם לשון בין השיניים, ולהבחין בין this (קרוב) ל-that (רחוק).',
    explanationHe:
      'th הוא צליל שאין בעברית, ולכן דוברי עברית מחליפים אותו ב-ס, ת, ז או פ. בכתיבה הוא תמיד th. יש לו שני גוונים: בלי קול (bath, math, thin, thick) ועם קול (this, that). בשני המקרים הלשון בין השיניים. השיעור מלמד לקרוא את הגוון בלי הקול; this ו-that הן מילות לב בינתיים. this = קרוב, that = רחוק — כמו "זה" ו"ההוא".',
    phonicsActivityHe:
      'הדגמה מול מראה: לשון בין השיניים ונשיפה. השוואה בשמיעה: המורה אומר th ואחר כך s, והילד מצביע על הכרטיס הנכון. מחברים: th-i-n, th-i-ck (th בהתחלה), b-a-th, m-a-th (th בסוף). קריאה: this / that עם חפצים — עט קרוב (this pen), עט רחוק (that pen). כתיבה: הכתבה bath, thick.',
    commonErrors: [
      { errorHe: 'אומר "סין" / "טין" במקום thin.', feedbackHe: 'זה צפוי לדוברי עברית. "לשון בין השיניים." האפליקציה לא בודקת הגייה; המורה מדגים מול מראה.' },
      { errorHe: 'כותב t או s במקום th.', feedbackHe: '"הצליל הזה נכתב תמיד בשתי אותיות: th."' },
      { errorHe: 'מחליף this ו-that.', feedbackHe: 'הדגם עם חפץ קרוב ורחוק. this = כאן, that = שם.' },
    ],
    profiles: {
      age8: 'משחק המראה (קצה הלשון בין השיניים) ומשחק קרוב/רחוק. לא לדרוש הגייה מושלמת.',
      age10: 'השיעור ברצף. אחריו: לכתוב this ... / that ... על חפצים בחדר.',
      age13: 'להסביר את ההבדל קולי/אל־קולי (bath מול this). אתגר: לתאר בכתב 3 חפצים בחדר עם this/that ו-thin/thick.',
    },
  },
};

// ---------------------------------------------------------------- Unit 13: w, x
export const unit13: Unit = {
  id: 'unit-13',
  hebrewHelp: 'onRequest',
  titleHe: 'שיעור 13',
  prerequisiteUnitIds: ['unit-12'],
  review: { graphemeIds: ['g.th', 'g.u'], wordIds: ['w.bath', 'w.sun'], sentenceIds: ['s.this-is-a-bath'] },
  graphemes: [
    letter(
      'g.w',
      'w',
      '/w/',
      'השפתיים עגולות כמו לאוּ, ומיד נפתחות: כמו ו בהתחלה של "וואו". לא כמו ו רגילה שנשמעת כמו ב רפה.',
      'double-you',
    ),
    letter('g.x', 'x', '/ks/', 'אות אחת, שני צלילים יחד: ק ו-ס, "קס". מופיעה בסוף מילים קצרות.', 'ex'),
  ],
  words: [
    pic('w.wax', 'wax', ['g.w', 'g.a', 'g.x'], 'emoji:🕯️', 'שעווה', '{w} זו שעווה, החומר שממנו עושים נרות, כמו נרות שבת.'),
    pic('w.box', 'box', ['g.b', 'g.o', 'g.x'], 'emoji:📦', 'קופסה / ארגז', '{w} זו קופסה או ארגז.'),
    pic('w.six', 'six', ['g.s', 'g.i', 'g.x'], 'emoji:6️⃣', 'שש', '{w} זה המספר שש, כמו ששת ימי המעשה.'),
    pic('w.fox', 'fox', ['g.f', 'g.o', 'g.x'], 'emoji:🦊', 'שועל', '{w} זה שועל, כמו במשלי השועל.'),
    fn('w.wet', 'wet', ['g.w', 'g.e', 'g.t'], 'רטוב', '{w} פירושו רטוב, כמו ידיים אחרי נטילת ידיים.'),
    fn('w.win', 'win', ['g.w', 'g.i', 'g.n'], 'לנצח / לזכות', '{w} פירושו לנצח או לזכות, למשל בחידון.'),
  ],
  graphemeGroups: [['g.w'], ['g.x']],
  spellingPracticeWordIds: ['w.wet', 'w.box'],
  sentences: [
    sentence('the fox is in the box.', ['w.the', 'w.fox', 'w.is', 'w.in', 'w.the', 'w.box'], 'השועל בתוך הארגז.'),
    sentence('six cups.', ['w.six', ['w.cup', 'plural']], 'שש כוסות.'),
    sentence('is the wax hot?', ['w.is', 'w.the', 'w.wax', 'w.hot'], 'האם השעווה חמה?'),
    sentence('the hat is wet.', ['w.the', 'w.hat', 'w.is', 'w.wet'], 'הכובע רטוב.'),
    sentence('I win.', ['w.i', 'w.win'], 'אני מנצח.'),
  ],
  blendDemosPerGroup: 2,
  sentenceBuildIds: ['s.the-fox-is-in-the-box', 's.is-the-wax-hot'],
  assessment: {
    listening: ['w.fox', 'w.six'],
    gpc: ['g.w', 'g.x'],
    decoding: ['w.box', 'w.wax'],
    spelling: ['w.six', 'w.fox'],
    sentences: ['s.the-hat-is-wet', 's.six-cups', 's.i-win'],
  },
  notes: {
    goalHe: 'לקרוא ולכתוב w ו-x, ולשאול שאלה פשוטה בהעברת is להתחלה ("is the wax hot?").',
    explanationHe:
      'w היא צליל שקרוב ל-ו של "וואו": שפתיים עגולות שנפתחות. דוברי עברית אומרים לפעמים ו רגילה (כמו ב רפה) במקומה — אבל באנגלית זה צליל של אות אחרת, שנלמד בהמשך. x היא אות אחת עם שני צלילים: ק+ס. שאלה: בעברית שואלים "השעווה חמה?" רק עם טון השאלה. באנגלית מזיזים את is להתחלה: the wax is hot ← is the wax hot? זה כלל של הדקדוק, לא רק טון.',
    phonicsActivityHe:
      'הדגמה: w עם שפתיים עגולות מול מראה; x = "קס" (שתי אצבעות לשני צלילים). מחברים: w-e-t, w-i-n, b-o-x, s-i-x. קריאה: משחק "הזזת is": כרטיסים the / wax / is / hot — הילד מזיז את is להתחלה ומוסיף "?". כתיבה: הכתבה six, fox (x אחת, לא ks!).',
    commonErrors: [
      { errorHe: 'קורא w כ-v ("וֶט").', feedbackHe: '"שפתיים עגולות, בלי שיניים." זו טעות הגייה צפויה; לא לעצור בגללה את הקריאה.' },
      { errorHe: 'כותב boks / bocs.', feedbackHe: '"ק+ס בסוף מילה קצרה = x אחת."' },
      { errorHe: 'בונה שאלה "the wax is hot?".', feedbackHe: '"בשאלה is עוברת להתחלה." הזז את האריח.' },
    ],
    profiles: {
      age8: 'משחק הזזת is בכרטיסים גדולים; חידון קצר בסוף (I win!).',
      age10: 'השיעור ברצף. אחריו: לכתוב 2 שאלות על חפצים בבית ולענות בעל פה.',
      age13: 'לנסח את כלל השאלה בעצמו, ולהפוך לשאלות בכתב את המשפטים עם is מהשיעורים 6–12 (משפטים בלי is צריכים מבנה אחר שעוד לא נלמד). סיכום: כל הדיגרפים שנלמדו (ll, ck, sh, ch, th) בטבלה אחת.',
    },
  },
};
