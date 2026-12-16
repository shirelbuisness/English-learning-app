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

const oralUnit = (u: Pick<Unit, 'id' | 'titleHe' | 'prerequisiteUnitIds' | 'phrases' | 'review' | 'assessment'>): Unit => ({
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

export const oralUnits: Unit[] = [oral1, oral2, oral3, oral4, oral5, oral6, oral7, oral8, oral9, oral10, oral11, oral12];
