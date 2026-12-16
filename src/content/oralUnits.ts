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

export const oralUnits: Unit[] = [oral1, oral2, oral3];
