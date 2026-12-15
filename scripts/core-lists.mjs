#!/usr/bin/env node
// Builds docs/curriculum/core-1000-words.md and core-1000-phrases.md from the hand-edited sources
// docs/curriculum/core/words.txt/words2.txt and phrases.txt/phrases2.txt, and annotates each item against the current
// course (which unit already teaches it, when it could be READ with the letters taught so far).
// It also checks both lists against the cultural blocklist. Usage: node scripts/core-lists.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { units } from '../src/content/index.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rows = (f) =>
  readFileSync(join(root, 'docs/curriculum/core', f), 'utf8')
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => l.split('|'));
const words = [...rows('words.txt'), ...rows('words2.txt')];
const phrases = [...rows('phrases.txt'), ...rows('phrases2.txt')];
const TIER1 = 500; // items 1-500 are tier 1 (top priority), 501+ tier 2
const tierOf = (i) => (i < TIER1 ? 'עליונה' : 'שנייה');

// ------------------------------------------------------------------ cultural blocklist
const BLOCKED = ['pig', 'pork', 'ham', 'bacon', 'shrimp', 'crab', 'lobster', 'beer', 'wine', 'church', 'cross', 'christmas', 'easter', 'santa', 'tv', 'television', 'movie', 'film', 'cinema', 'music', 'kiss', 'girlfriend', 'boyfriend', 'witch', 'magic', 'ghost', 'idol', 'god', 'dog', 'party', 'dance', 'wife', 'husband', 'girl', 'woman', 'lady', 'kill', 'dead', 'death', 'war', 'gun', 'blood', 'army', 'drunk', 'jesus', 'lord', 'honey,'];
const problems = [];
for (const r of [...words, ...phrases]) {
  for (const t of r[0].toLowerCase().match(/[a-z]+/g) ?? []) if (BLOCKED.includes(t)) problems.push(`${r[0]}: blocked word "${t}"`);
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

// ------------------------------------------------------------------ what the course teaches now
const inCourse = new Map(); // word -> { unit, kind }
const graphemeUnit = new Map(); // letter(s) -> unit number that teaches it
units.forEach((u, i) => {
  for (const g of u.graphemes) graphemeUnit.set(g.letter, i + 1);
  for (const w of u.words) if (!inCourse.has(w.text.toLowerCase())) inCourse.set(w.text.toLowerCase(), { unit: i + 1, kind: w.kind ?? 'picture' });
});
const heartInCourse = new Set([...inCourse].filter(([, v]) => v.kind === 'heart').map(([k]) => k));

/**
 * Estimate (heuristic, not a linguistic parser): the unit after which a word can be sounded out
 * with the letters taught so far, or null. Only simple short-vowel words qualify: exactly one
 * vowel letter, not final, no r-controlled / irregular / untaught patterns.
 */
const DIGRAPHS = ['sh', 'ch', 'th', 'ck', 'll'];
const IRREGULAR = new Set(['of', 'son', 'from', 'off', 'with', 'then', 'them', 'than', 'man', 'hand', 'hands', 'stand', 'an', 'was', 'what', 'want', 'who', 'does', 'both', 'most', 'does', 'put', 'push', 'pull', 'full', 'could', 'would', 'should', 'wash', 'watch', 'swim', 'think', 'mother', 'brother', 'month']);
function readableAfter(word) {
  const w = word.toLowerCase();
  if (IRREGULAR.has(w) || !/^[a-z]+$/.test(w)) return null;
  if (/[aeiou][rw]|[aeiou]{2}|ng|nk|ild|old|ind|ost|all|ull|ald|alk|^a[^a-z]|qu|wh|wr|kn|gh|ph/.test(w)) return null;
  const parts = [];
  for (let i = 0; i < w.length; ) {
    const d = DIGRAPHS.find((x) => w.startsWith(x, i));
    parts.push(d ?? w[i]);
    i += (d ?? w[i]).length;
  }
  const vowels = parts.filter((p) => 'aeiou'.includes(p));
  if (vowels.length !== 1 || 'aeiou'.includes(parts[parts.length - 1])) return null;
  const needed = parts.map((p) => graphemeUnit.get(p));
  return needed.some((n) => n === undefined) ? null : Math.max(...needed);
}
function consonantClusters(word) {
  return /[^aeiou]{2}/.test(word.toLowerCase().replace(/sh|ch|th|ck|ll/g, 'x'));
}

const stat = (word) => {
  const w = word.toLowerCase();
  const c = inCourse.get(w);
  if (c) return { code: c.kind === 'heart' ? 'heart' : 'now', text: `בקורס: שיעור ${c.unit}${c.kind === 'heart' ? ' (מילת לב)' : ''}`, unit: c.unit };
  const r = readableAfter(w);
  if (r) return { code: 'read', text: `אפשר לקרוא אחרי שיעור ${r}${consonantClusters(w) ? ' (צירוף עיצורים)' : ''}`, unit: r };
  return { code: 'oral', text: 'בעל פה / מילת לב', unit: null };
};

// ------------------------------------------------------------------ words
const tagHe = { pron: 'כינוי', det: 'מילת יחס/כמת', q: 'מילת שאלה', aux: 'פועל עזר', verb: 'פועל', noun: 'שם עצם', adj: 'תואר', adv: 'תואר פועל', prep: 'מילת יחס', conj: 'מילת חיבור', num: 'מספר', int: 'מילת קשר' };
const counts = { now: 0, heart: 0, read: 0, oral: 0 };
const tc = [{ now: 0, heart: 0, read: 0, oral: 0 }, { now: 0, heart: 0, read: 0, oral: 0 }];
const W = ['<div dir="rtl">', '', '# 1000 המילים הנפוצות: הצעה לליבת הקורס', ''];
W.push('**שני שלבי עדיפות:** מילים 1–500 הן **עדיפות עליונה** (הליבה, נלמדות קודם). מילים 501–1000 הן **עדיפות שנייה** ומשלימות אחריהן.', '');
W.push('**סטטוס: הצעה לאישור.** הרשימה נבחרה מתוך רשימת שכיחות אמיתית (ראו "מקור" בסוף), עם סינון תרבותי ותוספות מועטות. התרגום והסיווג הם טיוטה שצריכה בדיקה של מורה דובר עברית ואנגלית.', '');
W.push('| # | עדיפות | מילה | תרגום | סוג | מצב בקורס הנוכחי | הערה |', '|---|---|---|---|---|---|---|');
words.forEach((r, i) => {
  const s = stat(r[0]);
  counts[s.code]++;
  tc[i < TIER1 ? 0 : 1][s.code]++;
  W.push(`| ${i + 1} | ${tierOf(i)} | \`${r[0]}\` | ${r[1]} | ${tagHe[r[2]] ?? r[2]} | ${s.text} | ${r[3] ?? ''} |`);
});
W.push('', '## סיכום', '');
[0, 1].forEach((t) => W.push(`- **עדיפות ${t ? 'שנייה (501–1000)' : 'עליונה (1–500)'}:** בקורס ${tc[t].now}, מילות לב ${tc[t].heart}, אפשר לקרוא ${tc[t].read}, בעל פה ${tc[t].oral}.`));
W.push('');
W.push(`- כבר נלמדות בקורס (שיעורים 1–13): **${counts.now}** מילים.`);
W.push(`- מילות לב שכבר בקורס: **${counts.heart}**.`);
W.push(`- אפשר ללמד קריאה עם האותיות של שיעורים 1–13 (הערכה): **${counts.read}** מילים.`);
W.push(`- דורשות לימוד בעל פה או כמילת לב (או אותיות/דפוסי כתיב שעוד לא נלמדו): **${counts.oral}** מילים.`);
W.push('', '_ההערכה בנויה על כלל פשוט (אות תנועה אחת קצרה, בלי דפוסים לא רגילים) ולא על ניתוח לשוני מלא._', '');
W.push('## הוצאו מהרשימה, ולמה', '');
W.push('מילים שכיחות מאוד באנגלית מדוברת (לפי כתוביות סרטים), שהוצאו מכללי העולם שהגדרת: kill, dead, death, die, murder, shoot, gun, blood, war, army, police, fight, crime, prison, attack (אלימות); love, kiss, wife, husband, married, marriage, girlfriend, honey, baby-talk (זוגיות); girl, girls, woman, women, lady (דמויות: בנים, אבות, סבים ומורים); music, song, dance, movie, film, tv, radio, party, camera (בידור); church, christmas, easter, jesus, lord, cross (דתות אחרות); drunk, beer, wine (אלכוהול); dog (בספק, הושאר בחוץ). שמות פרטיים, קיצורים ("don", "ll") וקללות הוסרו אוטומטית.', '');
W.push('מילים עם ⚠ בעמודת ההערה (mother, mom, sister, she, her, phone, sing) דורשות החלטה שלך.', '');
W.push('## מקור', '');
W.push('- דירוג השכיחות: רשימת FrequencyWords (hermitdave, דגימה של כתוביות OpenSubtitles 2018) בהצלבה עם google-10000-english (אנגלית אמריקאית מהרשת), כדי להסיר שמות וקיצורים. בשתיהן **רק הדירוג שימש כקלט**; הבחירה, התרגום והסיווג הם עריכה שלנו.');
W.push('- **מגבלות:** שפת כתוביות היא שפת דיבור מבוגרים בסרטים, ולכן נוטה לדרמה, אלימות ורומנטיקה. ילדים מתחילים צריכים גם מילים יומיומיות שפחות שכיחות שם (food, bread, school, book), וכמה כאלה נוספו ידנית. זו שיקול דעת ולא תוצאה סטטיסטית.');
W.push('- **רישיון:** לא נבדק סופית. הרשימות הגולמיות לא נשמרות בפרויקט ולא נשלחות לילדים. לפני פרסום רשימה זו יש לאמת את תנאי הרישיון של שני המקורות.', '', '</div>', '');
writeFileSync(join(root, 'docs/curriculum/core-1000-words.md'), W.join('\n'));

// ------------------------------------------------------------------ phrases
const catHe = { greet: 'ברכות', polite: 'נימוס', q: 'שאלות', answer: 'תשובות ודעות', routine: 'סדר יום', feel: 'צרכים ורגשות', command: 'הוראות', home: 'בית ומשפחה', food: 'אוכל', time: 'זמן', place: 'מקום וכיוונים', shop: 'קניות', help: 'עזרה ובריאות', talk: 'שיחה', shabbat: 'שבת וחגים', past: 'עבר', future: 'עתיד', school: 'לימודים', days: 'ימים וזמן', weather: 'מזג אוויר', nature: 'טבע', body: 'גוף ובריאות', people: 'אנשים', compare: 'השוואות וכמויות', reason: 'סיבה ותנאי', request: 'בקשות והזמנות', react: 'תגובות', where: 'מיקום והכוונה', food2: 'אוכל', shabbat2: 'שבת, חיידר וחגים', routine2: 'סדר יום', feel2: 'רגשות', talk2: 'שיחה' };
const wordSet = new Set(words.map((r) => r[0].toLowerCase()));
const EXTRA_OK = new Set(['shabbat', 'shabbos', 'shalom', 'torah', 'rabbi', 'cheder', 'yeshiva', 'kiddush', 'challah', 'shofar', 'sukkah', 'menorah', 'matzah', 'synagogue', 'friday', 'candles', 'guests', 'holiday', 'david', "o'clock"]);
const P = ['<div dir="rtl">', '', '# 1000 הביטויים והצירופים הנפוצים: הצעה לליבת הקורס', ''];
P.push('**שני שלבי עדיפות:** ביטויים 1–500 הם **עדיפות עליונה** (הליבה). ביטויים 501–1000 הם **עדיפות שנייה**: עבר, עתיד, השוואות, ימים, מזג אוויר, קניות והכוונה, ומשלימים אחרי הליבה.', '');
P.push('**סטטוס: הצעה לאישור.** אין רשימת שכיחות מקובלת של ביטויים מלאים, ולכן הרשימה הזו **עריכה שלנו**: תבניות שיחה יומיומיות שנבנו מהמילים הנפוצות ומעולם הילדים (ראו "אי־ודאות" בסוף). התרגום טיוטה לבדיקת מורה.', '');
P.push('| # | עדיפות | ביטוי | תרגום | נושא | אפשר לקרוא? | הערה |', '|---|---|---|---|---|---|---|');
const pc = { read: 0, oral: 0 };
const ptc = [{ read: 0, oral: 0 }, { read: 0, oral: 0 }];
const missingCount = new Map();
let outside = 0;
phrases.forEach((r, i) => {
  const toks = r[0].toLowerCase().match(/[a-z']+/g) ?? [];
  const unitNeeded = [];
  const missing = [];
  for (const t of toks) {
    const base = t.replace(/'s$/, '');
    if (heartInCourse.has(base)) continue;
    const s = stat(base);
    if (s.unit) unitNeeded.push(s.unit);
    else missing.push(base);
  }
  for (const t of toks) if (!wordSet.has(t) && !EXTRA_OK.has(t) && !/s$|ed$|ing$/.test(t)) outside++;
  let read;
  if (missing.length === 0) {
    read = `כן, אחרי שיעור ${Math.max(0, ...unitNeeded)}`;
    pc.read++;
    ptc[i < TIER1 ? 0 : 1].read++;
  } else {
    read = `בעל פה (${[...new Set(missing)].slice(0, 4).join(', ')}${new Set(missing).size > 4 ? '…' : ''})`;
    pc.oral++;
    ptc[i < TIER1 ? 0 : 1].oral++;
    for (const m of new Set(missing)) missingCount.set(m, (missingCount.get(m) ?? 0) + 1);
  }
  P.push(`| ${i + 1} | ${tierOf(i)} | \`${r[0]}\` | ${r[1]} | ${catHe[r[2]] ?? r[2]} | ${read} | ${r[3] ?? ''} |`);
});
const top = [...missingCount].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([w, n]) => `${w} (${n})`).join(', ');
P.push('', '## סיכום', '');
[0, 1].forEach((t) => P.push(`- **עדיפות ${t ? 'שנייה (501–1000)' : 'עליונה (1–500)'}:** אפשר לקרוא ${ptc[t].read}, בעל פה ${ptc[t].oral}.`));
P.push('');
P.push(`- ביטויים שאפשר לקרוא אחרי שיעורים 1–13 (מכל המילים שנלמדו בקורס או מילות לב): **${pc.read}**.`);
P.push(`- ביטויים שיש בהם מילים שעוד אי אפשר לקרוא: **${pc.oral}**. אלה ילמדו **בעל פה** (שמיעה, הבנה, אמירה) וייקראו רק אחרי שהמילים יילמדו.`);
P.push(`- המילים החסרות הנפוצות ביותר בביטויים: ${top}.`, '');
P.push('## אי־ודאות', '');
P.push('- אין מקור שכיחות לביטויים מלאים. התבניות נבחרו לפי שיקול דעת של מורה לאנגלית: ברכות, שאלות בסיסיות, סדר יום, צרכים, הוראות כיתה, אוכל, זמן, מקום, קניות, עזרה ושבת.');
P.push('- חלק מהביטויים קצרים ודומים (למשל "I want some bread" / "I want some fish"). מטרתם להראות **תבנית**, שהילד ממלא בעצמו, ולא לשנן כל וריאציה.');
P.push('- ביטויי שבת וחגים הם תוספת תרבותית שאינה מבוססת שכיחות כללית. מסומן ⚠ מה שתלוי במנהג (למשל מי מדליק נרות).', '', '</div>', '');
writeFileSync(join(root, 'docs/curriculum/core-1000-phrases.md'), P.join('\n'));

console.log(`tier1 words ${JSON.stringify(tc[0])}; tier2 ${JSON.stringify(tc[1])}`);
console.log(`words: ${words.length} (now ${counts.now}, heart ${counts.heart}, readable ${counts.read}, oral ${counts.oral})`);
console.log(`phrases: ${phrases.length} (readable ${pc.read}, oral ${pc.oral}); tokens outside word list: ${outside}`);
