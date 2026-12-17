import type { Phrase, Unit } from './types.ts';

/**
 * Oral conversation units: everyday phrases learned by ear (hear → meaning → recognise → reply),
 * running alongside the phonics units. They teach no letters and assess no reading: a phrase may
 * contain words the learner cannot yet sound out. Phrases come from the core list
 * (docs/curriculum/core/phrases.txt). Each unit has at most six phrases.
 */
const phrase = (id: string, text: string, hebrewMeaning: string, replyIds?: string[]): Phrase => ({
  id: `p.${id}`,
  text,
  hebrewMeaning,
  audioId: `a.phrase.${id}`,
  ...(replyIds ? { replyIds: replyIds.map((r) => `p.${r}`) } : {}),
});

const oralUnit = (u: Pick<Unit, 'id' | 'titleHe' | 'prerequisiteUnitIds' | 'phrases' | 'dialogues' | 'review' | 'assessment'>): Unit => ({
  ...u,
  graphemes: [],
  words: [],
  graphemeGroups: [],
  spellingPracticeWordIds: [],
});

export const oral1 = oralUnit({
  id: 'oral-1',
  titleHe: 'שיחה: שלום ונימוס',
  prerequisiteUnitIds: [],
  phrases: [
    phrase('hello', 'hello', 'שלום'),
    phrase('good-morning', 'good morning', 'בוקר טוב'),
    phrase('how-are-you', 'how are you?', 'מה שלומך?', ['i-am-fine']),
    phrase('i-am-fine', 'I am fine, thank you', 'אני בסדר, תודה'),
    phrase('thank-you', 'thank you', 'תודה'),
    phrase('goodbye', 'goodbye', 'להתראות'),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.how-are-you', 'p.goodbye', 'p.thank-you'], replies: ['p.how-are-you'] },
});

export const oral2 = oralUnit({
  id: 'oral-2',
  titleHe: 'שיחה: מה אתה עושה?',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase('what-doing', 'what are you doing?', 'מה אתה עושה?', ['i-run', 'i-sit', 'i-read', 'i-wake-up']),
    phrase('i-run', 'I run', 'אני רץ'),
    phrase('i-sit', 'I sit', 'אני יושב'),
    phrase('i-read', 'I read', 'אני קורא'),
    phrase('i-wake-up', 'I wake up', 'אני מתעורר'),
    phrase('stop', 'stop', 'עצור'),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-run', 'p.i-wake-up', 'p.stop'], replies: ['p.what-doing'] },
});

export const oral3 = oralUnit({
  id: 'oral-3',
  titleHe: 'שיחה: איך אתה מרגיש?',
  prerequisiteUnitIds: ['oral-2'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.i-run', 'p.stop'] },
  phrases: [
    phrase('how-feel', 'how do you feel?', 'איך אתה מרגיש?', ['i-am-happy', 'i-am-sad', 'i-am-tired', 'i-am-hungry']),
    phrase('i-am-happy', 'I am happy', 'אני שמח'),
    phrase('i-am-sad', 'I am sad', 'אני עצוב'),
    phrase('i-am-tired', 'I am tired', 'אני עייף'),
    phrase('i-am-hungry', 'I am hungry', 'אני רעב'),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-am-happy', 'p.i-am-tired'], replies: ['p.how-feel'] },
});


export const oral4 = oralUnit({
  id: 'oral-4',
  titleHe: 'שיחה: משחקים',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("i-win", "I win!", "אני מנצח!"),
    phrase("my-turn", "my turn!", "התור שלי!"),
    phrase("your-turn", "your turn!", "התור שלך!"),
    phrase("no-fair", "no fair!", "לא הוגן!"),
    phrase("again", "again! again!", "עוד פעם! עוד פעם!"),
    phrase("ready-set-go", "ready, set, go!", "על המקומות, היכון, צא!"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-win', 'p.no-fair', 'p.ready-set-go'], replies: [] },
});

export const oral5 = oralUnit({
  id: 'oral-5',
  titleHe: 'שיחה: מי ראשון?',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("who-first", "who is first?", "מי ראשון?", ["i-am-first"]),
    phrase("i-am-first", "I am first!", "אני ראשון!"),
    phrase("close-one", "close one!", "כמעט!"),
    phrase("tie", "tie!", "תיקו!"),
    phrase("i-am-next", "I am next!", "אני הבא!"),
    phrase("you-are-it", "you are it!", "אתה התופס!"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.close-one', 'p.tie', 'p.you-are-it'], replies: ['p.who-first'] },
});

export const oral6 = oralUnit({
  id: 'oral-6',
  titleHe: 'שיחה: צחוק והפתעות',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("guess-what", "guess what?", "נחש מה?", ["what"]),
    phrase("what", "what?", "מה?"),
    phrase("just-kidding", "just kidding!", "סתם צוחק!"),
    phrase("so-funny", "that is so funny!", "זה כל כך מצחיק!"),
    phrase("you-are-crazy", "you are crazy!", "אתה משוגע!"),
    phrase("surprise", "surprise!", "הפתעה!"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.just-kidding', 'p.so-funny', 'p.surprise'], replies: ['p.guess-what'] },
});

export const oral7 = oralUnit({
  id: 'oral-7',
  titleHe: 'שיחה: אני הכי טוב',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("easy", "easy!", "קל!"),
    phrase("i-knew-it", "I knew it!", "ידעתי!"),
    phrase("watch-this", "watch this!", "תראה את זה!"),
    phrase("i-am-the-best", "I am the best!", "אני הכי טוב!"),
    phrase("not-bad", "not bad!", "לא רע!"),
    phrase("nice-try", "nice try!", "ניסיון יפה!"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.easy', 'p.watch-this', 'p.nice-try'], replies: [] },
});

export const oral8 = oralUnit({
  id: 'oral-8',
  titleHe: 'שיחה: אוכל טעים',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("i-am-starving", "I am starving!", "אני גווע ברעב!"),
    phrase("i-want-more", "I want more!", "אני רוצה עוד!"),
    phrase("that-is-mine", "that is mine!", "זה שלי!"),
    phrase("yum", "yum!", "נאם!"),
    phrase("smells-good", "smells so good!", "מריח כל כך טוב!"),
    phrase("hot-hot-hot", "hot, hot, hot!", "חם, חם, חם!"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-am-starving', 'p.that-is-mine', 'p.smells-good'], replies: [] },
});

export const oral9 = oralUnit({
  id: 'oral-9',
  titleHe: 'שיחה: אוי ואבוי!',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("oh-no", "oh no!", "אוי לא!"),
    phrase("uh-oh", "uh-oh!", "אופס!"),
    phrase("phew", "phew!", "פוף!"),
    phrase("so-bored", "I am so bored!", "משעמם לי!"),
    phrase("so-tired", "I am so tired!", "אני כל כך עייף!"),
    phrase("cant-believe", "I can not believe it!", "אני לא מאמין!"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.oh-no', 'p.phew', 'p.so-bored'], replies: [] },
});

export const oral10 = oralUnit({
  id: 'oral-10',
  titleHe: 'שיחה: חברים',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("can-i-play", "can I play too?", "אפשר גם אני לשחק?", ["sure-come"]),
    phrase("sure-come", "sure, come on!", "בטח, בוא!"),
    phrase("share-with-me", "share with me!", "תחלוק איתי!"),
    phrase("sit-next", "sit next to me!", "שב לידי!"),
    phrase("wait-for-me", "wait for me!", "חכה לי!"),
    phrase("follow-me", "follow me!", "בוא אחריי!"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.share-with-me', 'p.wait-for-me', 'p.follow-me'], replies: ['p.can-i-play'] },
});

export const oral11 = oralUnit({
  id: 'oral-11',
  titleHe: 'שיחה: אני לומד אנגלית',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("i-can-read-it", "I can read it!", "אני יכול לקרוא את זה!"),
    phrase("i-know-word", "I know that word!", "אני מכיר את המילה הזאת!"),
    phrase("say-again", "say it again!", "תגיד שוב!"),
    phrase("teach-me", "teach me!", "תלמד אותי!"),
    phrase("learning-english", "I am learning English!", "אני לומד אנגלית!"),
    phrase("look-at-me", "look at me!", "תסתכל עליי!"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-know-word', 'p.teach-me', 'p.look-at-me'], replies: [] },
});

export const oral12 = oralUnit({
  id: 'oral-12',
  titleHe: 'שיחה: תחרות וקנטורים',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase('you-lose', 'you lose!', 'הפסדת!'),
    phrase('you-wish', 'you wish!', 'תחלום!'),
    phrase('no-way', 'no way!', 'לא ייתכן!'),
    phrase('wow', 'wow!', 'וואו!'),
    phrase('cool', 'cool!', 'מגניב!'),
    phrase('awesome', 'awesome!', 'אדיר!'),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.you-wish', 'p.no-way', 'p.cool'], replies: [] },
});

export const oral13 = oralUnit({
  id: 'oral-13',
  titleHe: 'שיחה: בבוקר',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("i-wash-hands", "I wash my hands", "אני נוטל את הידיים"),
    phrase("i-pray", "I pray", "אני מתפלל"),
    phrase("i-eat-breakfast", "I eat breakfast", "אני אוכל ארוחת בוקר"),
    phrase("i-put-on-hat", "I put on my hat", "אני שם את הכובע"),
    phrase("i-go-to-school", "I go to school", "אני הולך לבית הספר"),
    phrase("i-come-home", "I come home", "אני חוזר הביתה"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-pray', 'p.i-put-on-hat', 'p.i-come-home'], replies: [] },
});

export const oral14 = oralUnit({
  id: 'oral-14',
  titleHe: 'שיחה: בערב',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("i-eat-dinner", "I eat dinner", "אני אוכל ארוחת ערב"),
    phrase("i-read-book", "I read a book", "אני קורא ספר"),
    phrase("i-turn-on-light", "I turn on the light", "אני מדליק את האור"),
    phrase("i-turn-off-light", "I turn off the light", "אני מכבה את האור"),
    phrase("i-go-to-bed", "I go to bed", "אני הולך למיטה"),
    phrase("i-sleep-well", "I sleep well", "אני ישן טוב"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-turn-on-light', 'p.i-go-to-bed', 'p.i-sleep-well'], replies: [] },
});

export const oral15 = oralUnit({
  id: 'oral-15',
  titleHe: 'שיחה: מה זה? איפה זה?',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("what-is-this", "what is this?", "מה זה?", ['it-is-book', 'it-is-hat']),
    phrase("it-is-book", "it is a book", "זה ספר"),
    phrase("it-is-hat", "it is a hat", "זה כובע"),
    phrase("where-is-book", "where is the book?", "איפה הספר?", ['it-is-here', 'it-is-there']),
    phrase("it-is-here", "it is here", "זה כאן"),
    phrase("it-is-there", "it is there", "זה שם"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.it-is-book', 'p.it-is-here', 'p.it-is-there'], replies: ['p.what-is-this'] },
});

export const oral16 = oralUnit({
  id: 'oral-16',
  titleHe: 'שיחה: מוכנים?',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("are-you-ready", "are you ready?", "אתה מוכן?", ['i-am-ready', 'just-a-minute']),
    phrase("i-am-ready", "I am ready", "אני מוכן"),
    phrase("just-a-minute", "just a minute", "רק רגע"),
    phrase("i-do-not-know", "I do not know", "אני לא יודע"),
    phrase("maybe", "maybe", "אולי"),
    phrase("i-understand", "I understand", "אני מבין"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-do-not-know', 'p.maybe', 'p.i-understand'], replies: ['p.are-you-ready'] },
});

export const oral17 = oralUnit({
  id: 'oral-17',
  titleHe: 'שיחה: מה אתה רוצה?',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("what-do-you-want", "what do you want?", "מה אתה רוצה?", ['i-want-drink', 'i-want-bread', 'i-want-milk', 'i-want-apple']),
    phrase("i-want-drink", "I want a drink", "אני רוצה לשתות"),
    phrase("i-want-bread", "I want some bread", "אני רוצה קצת לחם"),
    phrase("i-want-milk", "I want some milk", "אני רוצה קצת חלב"),
    phrase("i-want-apple", "I want an apple", "אני רוצה תפוח"),
    phrase("no-more-thanks", "no more, thank you", "לא עוד, תודה"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-want-drink', 'p.i-want-apple', 'p.no-more-thanks'], replies: ['p.what-do-you-want'] },
});

export const oral18 = oralUnit({
  id: 'oral-18',
  titleHe: 'שיחה: מה השעה?',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("what-time", "what time is it?", "מה השעה?", ['one-oclock', 'two-oclock']),
    phrase("one-oclock", "it is one o'clock", "השעה אחת"),
    phrase("two-oclock", "it is two o'clock", "השעה שתיים"),
    phrase("it-is-morning", "it is morning", "זה בוקר"),
    phrase("it-is-night", "it is night", "זה לילה"),
    phrase("it-is-late", "it is late", "מאוחר"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.two-oclock', 'p.it-is-morning', 'p.it-is-late'], replies: ['p.what-time'] },
});

export const oral19 = oralUnit({
  id: 'oral-19',
  titleHe: 'שיחה: איפה אתה?',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("where-are-you", "where are you?", "איפה אתה?", ['i-am-here', 'i-am-at-home']),
    phrase("i-am-here", "I am here", "אני כאן"),
    phrase("i-am-at-home", "I am at home", "אני בבית"),
    phrase("where-is-dad", "where is dad?", "איפה אבא?", ['dad-at-work', 'dad-at-home']),
    phrase("dad-at-work", "my father is at work", "אבא שלי בעבודה"),
    phrase("dad-at-home", "my father is at home", "אבא שלי בבית"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-am-here', 'p.dad-at-work', 'p.dad-at-home'], replies: ['p.where-are-you'] },
});

export const oral20 = oralUnit({
  id: 'oral-20',
  titleHe: 'שיחה: בחנות',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("how-much-this", "how much is this?", "כמה זה עולה?", ['too-much']),
    phrase("too-much", "it is too much", "זה יותר מדי"),
    phrase("i-have-money", "I have money", "יש לי כסף"),
    phrase("i-want-to-buy-it", "I want to buy it", "אני רוצה לקנות את זה"),
    phrase("do-you-have-hat", "do you have a hat?", "יש לך כובע?"),
    phrase("here-you-are", "here you are", "בבקשה"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-have-money', 'p.i-want-to-buy-it', 'p.here-you-are'], replies: ['p.how-much-this'] },
});

export const oral21 = oralUnit({
  id: 'oral-21',
  titleHe: 'שיחה: עזרה',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("please-help-me", "please help me", "בבקשה עזור לי"),
    phrase("i-am-lost", "I am lost", "אני אבוד"),
    phrase("i-need-doctor", "I need a doctor", "אני צריך רופא"),
    phrase("it-hurts", "it hurts", "זה כואב"),
    phrase("be-careful", "be careful", "היה זהיר"),
    phrase("i-do-not-feel-well", "I do not feel well", "אני לא מרגיש טוב"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-am-lost', 'p.it-hurts', 'p.be-careful'], replies: [] },
});

export const oral22 = oralUnit({
  id: 'oral-22',
  titleHe: 'שיחה: בכיתה',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("listen", "listen", "הקשב"),
    phrase("look-at-me-cmd", "look at me", "תסתכל עליי"),
    phrase("read-it", "read it", "קרא את זה"),
    phrase("write-it-down", "write it down", "כתוב את זה"),
    phrase("say-it-again", "say it again", "תגיד את זה שוב"),
    phrase("repeat-after-me", "repeat after me", "חזור אחריי"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.listen', 'p.write-it-down', 'p.repeat-after-me'], replies: [] },
});

export const oral23 = oralUnit({
  id: 'oral-23',
  titleHe: 'שיחה: שבת',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("shabbat-shalom", "Shabbat shalom", "שבת שלום"),
    phrase("tomorrow-shabbat", "tomorrow is Shabbat", "מחר שבת"),
    phrase("we-say-kiddush", "we say kiddush", "אנחנו אומרים קידוש"),
    phrase("we-eat-challah", "we eat challah on Shabbat", "אוכלים חלה בשבת"),
    phrase("we-rest", "we rest on Shabbat", "אנחנו נחים בשבת"),
    phrase("pray-with-father", "I pray with my father", "אני מתפלל עם אבא שלי"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.shabbat-shalom', 'p.we-eat-challah', 'p.we-rest'], replies: [] },
});

export const oral24 = oralUnit({
  id: 'oral-24',
  titleHe: 'שיחה: בחיידר',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("i-go-to-cheder", "I go to cheder", "אני הולך לחיידר"),
    phrase("i-learn-torah", "I learn Torah", "אני לומד תורה"),
    phrase("i-listen-teacher", "I listen to the teacher", "אני מקשיב למורה"),
    phrase("i-ask-question", "I ask a question", "אני שואל שאלה"),
    phrase("who-is-teacher", "who is your teacher?", "מי המורה שלך?", ['teacher-is-rabbi']),
    phrase("teacher-is-rabbi", "my teacher is the rabbi", "המורה שלי הוא הרב"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-go-to-cheder', 'p.i-learn-torah', 'p.i-ask-question'], replies: ['p.who-is-teacher'] },
});

export const oral25 = oralUnit({
  id: 'oral-25',
  titleHe: 'שיחה: נימוס',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("please", "please", "בבקשה"),
    phrase("sorry", "sorry", "סליחה"),
    phrase("excuse-me", "excuse me", "סליחה, אפשר?"),
    phrase("you-are-welcome", "you are welcome", "על לא דבר"),
    phrase("no-problem", "no problem", "אין בעיה"),
    phrase("well-done", "well done", "כל הכבוד"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.please', 'p.you-are-welcome', 'p.well-done'], replies: [] },
});

export const oral26 = oralUnit({
  id: 'oral-26',
  titleHe: 'שיחה: משפחה ובית',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("this-is-my-house", "this is my house", "זה הבית שלי"),
    phrase("this-is-my-room", "this is my room", "זה החדר שלי"),
    phrase("my-father-here", "my father is here", "אבא שלי כאן"),
    phrase("i-have-brother", "I have a brother", "יש לי אח"),
    phrase("grandfather-nice", "my grandfather is nice", "סבא שלי נחמד"),
    phrase("family-big", "my family is big", "המשפחה שלי גדולה"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.this-is-my-house', 'p.i-have-brother', 'p.grandfather-nice'], replies: [] },
});

export const oral27 = oralUnit({
  id: 'oral-27',
  titleHe: 'שיחה: מילים לפקודה',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("stop-cmd", "stop", "עצור"),
    phrase("wait-cmd", "wait", "חכה"),
    phrase("come-here", "come here", "בוא הנה"),
    phrase("come-with-me", "come with me", "בוא איתי"),
    phrase("stand-up", "stand up", "קום"),
    phrase("be-quiet", "be quiet", "היה בשקט"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.wait-cmd', 'p.come-with-me', 'p.be-quiet'], replies: [] },
});

export const oral28 = oralUnit({
  id: 'oral-28',
  titleHe: 'שיחה: היום, מחר, אתמול',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("today", "today", "היום"),
    phrase("tomorrow", "tomorrow", "מחר"),
    phrase("yesterday", "yesterday", "אתמול"),
    phrase("now", "now", "עכשיו"),
    phrase("soon", "soon", "בקרוב"),
    phrase("every-day", "every day", "כל יום"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.tomorrow', 'p.yesterday', 'p.soon'], replies: [] },
});

export const oral29 = oralUnit({
  id: 'oral-29',
  titleHe: 'שיחה: למעלה ולמטה',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("up-down-up", "up", "למעלה"),
    phrase("down", "down", "למטה"),
    phrase("go-left", "go left", "לך שמאלה"),
    phrase("go-right", "go right", "לך ימינה"),
    phrase("go-straight", "go straight", "לך ישר"),
    phrase("it-is-near", "it is near", "זה קרוב"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.down', 'p.go-left', 'p.go-straight'], replies: [] },
});

export const oral30 = oralUnit({
  id: 'oral-30',
  titleHe: 'שיחה: כן, לא, אולי',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("yes", "yes", "כן"),
    phrase("no", "no", "לא"),
    phrase("i-agree", "I agree", "אני מסכים"),
    phrase("you-are-right", "you are right", "אתה צודק"),
    phrase("that-is-wrong", "that is wrong", "זה לא נכון"),
    phrase("i-am-not-sure", "I am not sure", "אני לא בטוח"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.no', 'p.you-are-right', 'p.i-am-not-sure'], replies: [] },
});

export const oral31 = oralUnit({
  id: 'oral-31',
  titleHe: 'שיחה: למה?',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("why-sad", "why are you sad?", "למה אתה עצוב?", ['because-tired', 'because-hungry']),
    phrase("because-tired", "because I am tired", "כי אני עייף"),
    phrase("because-hungry", "because I am hungry", "כי אני רעב"),
    phrase("why-late", "why are you late?", "למה אתה מאחר?", ['because-bus']),
    phrase("because-bus", "because the bus is late", "כי האוטובוס מאחר"),
    phrase("why-not", "why not?", "למה לא?"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.because-tired', 'p.because-bus', 'p.why-not'], replies: ['p.why-sad'] },
});

export const oral32 = oralUnit({
  id: 'oral-32',
  titleHe: 'שיחה: מי? מתי?',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("who-is-that", "who is that?", "מי זה?", ['he-is-my-brother']),
    phrase("he-is-my-brother", "he is my brother", "הוא אח שלי"),
    phrase("when-do-we-eat", "when do we eat?", "מתי אוכלים?", ['we-eat-soon']),
    phrase("we-eat-soon", "we eat soon", "אוכלים בקרוב"),
    phrase("how-old-are-you", "how old are you?", "בן כמה אתה?"),
    phrase("i-am-ten", "I am ten", "אני בן עשר"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.he-is-my-brother', 'p.we-eat-soon', 'p.how-old-are-you'], replies: ['p.who-is-that'] },
});

export const oral33 = oralUnit({
  id: 'oral-33',
  titleHe: 'שיחה: אני רוצה / אני יכול',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("i-can-do-it", "I can do it", "אני יכול לעשות את זה"),
    phrase("i-cannot-do-it", "I cannot do it", "אני לא יכול לעשות את זה"),
    phrase("let-me-try", "let me try", "תן לי לנסות"),
    phrase("try-again", "try again", "נסה שוב"),
    phrase("i-got-it", "I got it", "הבנתי"),
    phrase("help-me", "help me", "עזור לי"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-cannot-do-it', 'p.let-me-try', 'p.i-got-it'], replies: [] },
});

export const oral34 = oralUnit({
  id: 'oral-34',
  titleHe: 'שיחה: הכול בסדר?',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("are-you-okay", "are you okay?", "אתה בסדר?", ['i-am-okay-now']),
    phrase("i-am-okay-now", "I am okay now", "אני בסדר עכשיו"),
    phrase("what-happened", "what happened?", "מה קרה?", ['i-lost-my-key']),
    phrase("i-lost-my-key", "I lost my key", "איבדתי את המפתח"),
    phrase("never-mind", "never mind", "לא נורא"),
    phrase("get-well-soon", "get well soon", "רפואה שלמה"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-am-okay-now', 'p.i-lost-my-key', 'p.get-well-soon'], replies: ['p.are-you-okay'] },
});

export const oral35 = oralUnit({
  id: 'oral-35',
  titleHe: 'שיחה: לאכול ולשתות',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("the-food-is-good", "the food is good", "האוכל טוב"),
    phrase("the-tea-is-hot", "the tea is hot", "התה חם"),
    phrase("it-is-too-hot", "it is too hot", "זה חם מדי"),
    phrase("i-am-full", "I am full", "אני שבע"),
    phrase("pass-the-bread", "pass the bread", "תעביר את הלחם"),
    phrase("dinner-is-ready", "dinner is ready", "ארוחת הערב מוכנה"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.it-is-too-hot', 'p.i-am-full', 'p.dinner-is-ready'], replies: [] },
});

export const oral36 = oralUnit({
  id: 'oral-36',
  titleHe: 'שיחה: בבית הספר',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("i-write-letter", "I write a letter", "אני כותב מכתב"),
    phrase("i-answer-question", "I answer the question", "אני עונה על השאלה"),
    phrase("i-play-with-friend", "I play with my friend", "אני משחק עם החבר שלי"),
    phrase("i-help-father", "I help my father", "אני עוזר לאבא שלי"),
    phrase("i-do-my-work", "I do my work", "אני עושה את העבודה שלי"),
    phrase("after-school", "after school", "אחרי בית הספר"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.i-write-letter', 'p.i-help-father', 'p.after-school'], replies: [] },
});

export const oral37 = oralUnit({
  id: 'oral-37',
  titleHe: 'שיחה: חגים',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("happy-holiday", "happy holiday", "חג שמח"),
    phrase("happy-new-year", "happy new year", "שנה טובה"),
    phrase("we-sit-in-sukkah", "we sit in the sukkah", "אנחנו יושבים בסוכה"),
    phrase("we-blow-shofar", "we blow the shofar", "אנחנו תוקעים בשופר"),
    phrase("we-have-guests", "we have guests", "יש לנו אורחים"),
    phrase("welcome-guests", "welcome, guests", "ברוכים הבאים, אורחים"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.happy-holiday', 'p.we-sit-in-sukkah', 'p.welcome-guests'], replies: [] },
});

export const oral38 = oralUnit({
  id: 'oral-38',
  titleHe: 'שיחה: אני חושב ש...',
  prerequisiteUnitIds: ['oral-1'],
  review: { graphemeIds: [], wordIds: [], phraseIds: ['p.hello', 'p.thank-you'] },
  phrases: [
    phrase("i-think-so-too", "I think so too", "גם אני חושב כך"),
    phrase("that-is-a-great-idea", "that is a great idea", "זה רעיון נהדר"),
    phrase("that-is-enough", "that is enough", "זה מספיק"),
    phrase("it-does-not-matter", "it does not matter", "זה לא משנה"),
    phrase("tell-me-story", "tell me a story", "ספר לי סיפור"),
    phrase("it-is-true", "it is true", "זה נכון"),
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], phrases: ['p.that-is-a-great-idea', 'p.that-is-enough', 'p.tell-me-story'], replies: [] },
});

export const oral39 = oralUnit({
  id: 'oral-39',
  titleHe: 'שיחה בשיחה: מה אתה רוצה לאכול?',
  prerequisiteUnitIds: ['oral-17'],
  dialogues: [
    {
      id: 'dlg.food',
      titleHe: 'שני חברים מדברים על אוכל',
      lines: [
        { speaker: 'a', phraseId: 'p.what-do-you-want' },
        { speaker: 'b', phraseId: 'p.i-want-bread' },
        { speaker: 'b', phraseId: 'p.what-do-you-want' },
        { speaker: 'a', phraseId: 'p.i-want-apple' },
      ],
      questions: [
        { id: 'dq.food-a', textHe: 'מה חבר א׳ רוצה לאכול?', correctOptionId: 'p.i-want-apple', optionIds: ['p.i-want-apple', 'p.i-want-bread', 'p.i-want-milk', 'p.i-want-drink'] },
        { id: 'dq.food-b', textHe: 'מה חבר ב׳ רוצה לאכול?', correctOptionId: 'p.i-want-bread', optionIds: ['p.i-want-bread', 'p.i-want-apple', 'p.i-want-milk', 'p.i-want-drink'] },
      ],
    },
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], comprehension: ['dq.food-a', 'dq.food-b'] },
});

export const oral40 = oralUnit({
  id: 'oral-40',
  titleHe: 'שיחה בשיחה: איך אתה מרגיש?',
  prerequisiteUnitIds: ['oral-3'],
  dialogues: [
    {
      id: 'dlg.feel',
      titleHe: 'שני חברים מדברים על הרגשות שלהם',
      lines: [
        { speaker: 'a', phraseId: 'p.how-feel' },
        { speaker: 'b', phraseId: 'p.i-am-tired' },
        { speaker: 'b', phraseId: 'p.how-feel' },
        { speaker: 'a', phraseId: 'p.i-am-happy' },
      ],
      questions: [
        { id: 'dq.feel-b', textHe: 'איך חבר ב׳ מרגיש?', correctOptionId: 'p.i-am-tired', optionIds: ['p.i-am-tired', 'p.i-am-happy', 'p.i-am-sad', 'p.i-am-hungry'] },
        { id: 'dq.feel-a', textHe: 'איך חבר א׳ מרגיש?', correctOptionId: 'p.i-am-happy', optionIds: ['p.i-am-happy', 'p.i-am-tired', 'p.i-am-sad', 'p.i-am-hungry'] },
      ],
    },
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], comprehension: ['dq.feel-a', 'dq.feel-b'] },
});

export const oral41 = oralUnit({
  id: 'oral-41',
  titleHe: 'תיק בלש: איפה כולם?',
  prerequisiteUnitIds: ['oral-19'],
  dialogues: [
    {
      id: 'dlg.detective',
      titleHe: 'תיק סודי: שני סוכנים מדברים',
      lines: [
        { speaker: 'a', phraseId: 'p.where-are-you' },
        { speaker: 'b', phraseId: 'p.i-am-at-home' },
        { speaker: 'a', phraseId: 'p.where-is-dad' },
        { speaker: 'b', phraseId: 'p.dad-at-work' },
      ],
      questions: [
        { id: 'dq.detective-dad', textHe: 'איפה אבא? (פתרו את התיק!)', correctOptionId: 'p.dad-at-work', optionIds: ['p.dad-at-work', 'p.dad-at-home', 'p.i-am-at-home', 'p.i-am-here'] },
        { id: 'dq.detective-friend', textHe: 'איפה חבר ב׳?', correctOptionId: 'p.i-am-at-home', optionIds: ['p.i-am-at-home', 'p.dad-at-work', 'p.dad-at-home', 'p.i-am-here'] },
      ],
    },
  ],
  assessment: { listening: [], gpc: [], decoding: [], spelling: [], comprehension: ['dq.detective-dad', 'dq.detective-friend'] },
});

export const oralUnits: Unit[] = [oral1, oral2, oral3, oral4, oral5, oral6, oral7, oral8, oral9, oral10, oral11, oral12, oral13, oral14, oral15, oral16, oral17, oral18, oral19, oral20, oral21, oral22, oral23, oral24, oral25, oral26, oral27, oral28, oral29, oral30, oral31, oral32, oral33, oral34, oral35, oral36, oral37, oral38, oral39, oral40, oral41];
