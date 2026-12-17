// End-to-end check of the production build in a real browser (Playwright + Chromium).
// Covers: full lesson, assisted vs independent attempts, profile isolation, restart/resume with a
// spelling draft, RTL/LTR rendering, offline readiness, offline reload and offline audio playback.
// Usage: npm run build && node e2e/lesson.e2e.mjs   (requires Playwright with Chromium installed)
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { getDialogueQuestion, getPhrase } from '../src/content/index.ts';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const PORT = 4179;
const BASE = `http://localhost:${PORT}`;
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe', detached: true });
const stopServer = () => {
  try {
    process.kill(-server.pid, 'SIGTERM');
  } catch {
    /* already stopped */
  }
};
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => d.toString().includes(String(PORT)) && resolve());
  server.on('exit', () => reject(new Error('preview server exited')));
  setTimeout(() => reject(new Error('preview server timeout')), 20000);
});

const profileDir = mkdtempSync(join(tmpdir(), 'ela-e2e-'));
const launch = () => chromium.launchPersistentContext(profileDir, { viewport: { width: 1280, height: 900 } });

const btn = (page, name) => page.getByRole('button', { name, exact: true });
const stepInfo = (page) =>
  page.locator('main').evaluate((m) => ({ id: m.getAttribute('data-step-id'), kind: m.getAttribute('data-step-kind') }));

/** From the learner-selection screen (or that learner's unit list): open a unit for a learner. */
async function openLearner(page, learnerId, unitId = 'unit-1') {
  const card = page.locator(`[data-testid="learner-${learnerId}"] button`).first();
  const unitCard = page.locator(`[data-testid="unit-${unitId}"]`);
  await card.or(unitCard).first().waitFor(); // lists load asynchronously
  if (await card.isVisible()) await card.click();
  await page.locator(`[data-testid="unit-${unitId}"] button`).first().click();
  await page.locator('main[data-step-id]').waitFor();
}

/** Back to the learner-selection screen from a lesson or a learner's unit list. */
async function toSelect(page) {
  const exit = page.getByRole('button', { name: /יציאה/ });
  if (await exit.isVisible()) await exit.click();
  const home = btn(page, 'חזרה למסך הראשי');
  if (await home.isVisible()) await home.click();
  await btn(page, 'חזרה לבחירת לומד').click();
  await page.locator('[data-testid^="learner-learner-"]').first().waitFor();
}

/** Performs the current step. `wrongFirst` answers incorrectly once before answering correctly. */
async function doStep(page, { wrongFirst = false, wrongTimes = wrongFirst ? 1 : 0, stopAtDraft = false } = {}) {
  const { id, kind } = await stepInfo(page);
  const target = id.split('.').slice(-2).join('.'); // e.g. "w.sat" or "g.s"
  switch (kind) {
    case 'intro':
      await page.getByRole('button', { name: /להקשיב/ }).click();
      await btn(page, 'להמשיך').click();
      break;
    case 'learnWord':
    case 'learnPhrase':
    case 'playDialogue':
    case 'assessmentIntro':
      await btn(page, 'להמשיך').click();
      break;
    case 'learnGrapheme':
      await page.getByTestId('grapheme-sound').click();
      await btn(page, 'להמשיך').click();
      break;
    case 'blendDemo':
      await page.getByRole('button', { name: /צליל אחרי צליל/ }).click();
      await btn(page, 'להמשיך').click({ timeout: 15000 });
      break;
    case 'listenChoose':
    case 'soundChoose':
    case 'decodeChoose':
    case 'listenPhrase':
    case 'readSentence': {
      for (let w = 0; w < wrongTimes; w++) {
        await page.locator(`button[data-option]:not([data-option="${target}"]):not([disabled])`).first().click();
        await page.getByRole('status').waitFor();
      }
      await page.locator(`button[data-option="${target}"]`).click();
      break;
    }
    case 'chooseReply': {
      // Any valid reply is correct; the question itself is never an option.
      const valid = getPhrase(target).replyIds;
      for (let w = 0; w < wrongTimes; w++) {
        await page.locator('button[data-option]:not([disabled])').evaluateAll((els, ok) => els.find((e) => !ok.includes(e.getAttribute('data-option')))?.click(), valid);
        await page.getByRole('status').waitFor();
      }
      await page.locator('button[data-option]:not([disabled])').evaluateAll((els, ok) => els.find((e) => ok.includes(e.getAttribute('data-option')))?.click(), valid);
      break;
    }
    case 'dialogueQuestion': {
      const correct = getDialogueQuestion(target).correctOptionId;
      for (let w = 0; w < wrongTimes; w++) {
        await page.locator('button[data-option]:not([disabled])').evaluateAll((els, ok) => els.find((e) => e.getAttribute('data-option') !== ok)?.click(), correct);
        await page.getByRole('status').waitFor();
      }
      await page.locator('button[data-option]:not([disabled])').evaluateAll((els, ok) => els.find((e) => e.getAttribute('data-option') === ok)?.click(), correct);
      break;
    }
    case 'spell': {
      const tiles = page.locator('[data-testid="tile-bank"] button[data-tile-id^="tile-"]:not([data-tile-id^="tile-x"])');
      const n = await tiles.count();
      if (stopAtDraft) {
        await page.locator('[data-tile-id^="tile-0-"]').click();
        return { id, kind, draft: true };
      }
      for (let i = 0; i < n; i++) {
        const tile = page.locator(`[data-tile-id^="tile-${i}-"]`);
        if (await tile.isEnabled()) await tile.click(); // a restored draft may already hold it
      }
      await btn(page, 'לבדוק').click();
      break;
    }
    case 'buildSentence': {
      const n = await page.locator('[data-testid="tile-bank"] button[data-tile-id^="word-"]:not([data-tile-id^="word-x"])').count();
      for (let i = 0; i < n; i++) await page.locator(`[data-tile-id^="word-${i}-"]`).click();
      await btn(page, 'לבדוק').click();
      break;
    }
    case 'complete':
      return { id, kind, done: true };
  }
  // After a correct answer: next round (same step, feedback clears) or continue (step changes).
  let sameStep = false;
  if (['listenChoose', 'soundChoose', 'decodeChoose', 'spell', 'readSentence', 'buildSentence', 'listenPhrase', 'chooseReply', 'dialogueQuestion'].includes(kind)) {
    const cont = btn(page, 'להמשיך');
    const next = btn(page, 'עוד אחד');
    await Promise.race([cont.waitFor(), next.waitFor()]);
    if (await next.isVisible()) {
      await next.click();
      sameStep = true;
    } else await cont.click();
  }
  if (sameStep) await page.getByRole('status').waitFor({ state: 'detached' });
  else await page.waitForFunction((prev) => document.querySelector('main')?.getAttribute('data-step-id') !== prev, id);
  return { id, kind };
}

async function readDb(page) {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('english-learning-app');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction(['attempts', 'sessions'], 'readonly');
          const out = {};
          tx.objectStore('attempts').getAll().onsuccess = (e) => (out.attempts = e.target.result);
          tx.objectStore('sessions').getAll().onsuccess = (e) => (out.sessions = e.target.result);
          tx.oncomplete = () => resolve(out);
        };
      }),
  );
}

let context;
try {
  context = await launch();
  let page = context.pages()[0] ?? (await context.newPage());
  const consoleErrors = [];
  page.on('pageerror', (e) => consoleErrors.push(e.message));
  await page.goto(BASE);

  // Offline readiness must be reported only after every file is cached.
  await page.waitForSelector('[data-offline-state="ready"]', { timeout: 30000 });
  const cacheCheck = await page.evaluate(async () => {
    const m = await (await fetch('/precache-manifest.json')).json();
    const cache = await caches.open('ela-precache-' + m.version);
    const missing = [];
    for (const u of m.urls) if (!(await cache.match(u))) missing.push(u);
    return { total: m.urls.length, missing, audio: m.urls.filter((u) => u.startsWith('/audio/')).length };
  });
  check('offline: every precached file present when "ready" shown', cacheCheck.missing.length === 0, `${cacheCheck.total} files, ${cacheCheck.audio} audio`);

  // RTL/LTR
  const dir = await page.evaluate(() => ({ dir: document.documentElement.dir, lang: document.documentElement.lang }));
  check('RTL: <html lang="he" dir="rtl">', dir.dir === 'rtl' && dir.lang === 'he');
  check('audio placeholder notice shown (not release-ready)', await page.getByTestId('audio-notice').isVisible());

  // Learner 1: full lesson, one practice and one assessment item answered wrong first.
  await openLearner(page, 'learner-lion');
  let guard = 0;
  let wrongPracticeDone = false;
  let wrongAssessDone = false;
  let rtlChecked = false;
  while (guard++ < 200) {
    const { id, kind } = await stepInfo(page);
    if (kind === 'complete') break;
    if (!rtlChecked && kind === 'learnWord') {
      const en = await page.locator('main [lang="en"]').first().evaluate((el) => ({ dir: getComputedStyle(el).direction, bidi: getComputedStyle(el).unicodeBidi }));
      check('LTR: English word renders ltr + isolated inside RTL page', en.dir === 'ltr' && en.bidi === 'isolate', JSON.stringify(en));
      rtlChecked = true;
    }
    if (kind === 'spell' && !rtlChecked) rtlChecked = true;
    if (!wrongPracticeDone && id.includes('.listen.practice.')) {
      // Regression: after two errors the answer is revealed; clicking it must not earn praise.
      wrongPracticeDone = true;
      const target = id.split('.').slice(-2).join('.');
      for (let w = 0; w < 2; w++) {
        await page.locator(`button[data-option]:not([data-option="${target}"]):not([disabled])`).first().click();
        await page.getByRole('status').waitFor();
      }
      await page.getByText('התשובה הנכונה מסומנת').waitFor();
      await page.locator(`button[data-option="${target}"]`).click();
      await btn(page, 'עוד אחד').waitFor();
      const msg = await page.getByRole('status').textContent();
      check('revealed answer gets "now you saw the answer", not praise', msg === 'עכשיו ראיתם את התשובה. ננסה עוד אחד.' && !msg.includes('כל הכבוד'), msg);
      const next = btn(page, 'עוד אחד');
      await next.click();
      await page.getByRole('status').waitFor({ state: 'detached' });
      continue;
    }
    let wrongFirst = false;
    if (!wrongAssessDone && id.includes('.assess.decoding.')) wrongFirst = wrongAssessDone = true;
    await doStep(page, { wrongFirst });
  }
  const finalStep = await stepInfo(page);
  check('learner 1 completed the whole lesson', finalStep.kind === 'complete', `${guard} steps`);
  const summary = await page.locator('[data-testid="evidence-summary"] li').allTextContents();
  check('completion shows 4 separate skill results', summary.length === 4, summary.join(' | '));
  const decodingRow = await page.locator('[data-skill="decoding"]').textContent();
  check('assessment counts the wrong-then-right item as not independent', /2 מתוך 3/.test(decodingRow ?? ''), decodingRow);

  let data = await readDb(page);
  const lionAttempts = data.attempts.filter((a) => a.learnerId === 'learner-lion');
  const assess = lionAttempts.filter((a) => a.mode === 'assessment');
  const retry = assess.find((a) => !a.firstResponse);
  check(
    'attempts: first response recorded separately from assisted retry',
    !!retry && retry.assisted && !retry.independent && assess.filter((a) => a.independent && a.correct).length === 12 &&
      assess.filter((a) => a.independent && !a.correct).length === 1,
    `${assess.length} attempts; independent correct ${assess.filter((a) => a.independent && a.correct).length}`,
  );
  check('attempts carry skill labels for all four skills', new Set(assess.map((a) => a.skill)).size === 4);
  check('completion announces that Unit 2 is now open', await page.getByTestId('next-unit').isVisible());

  // Learner 1 continues into Unit 2 (unlocked only by completing Unit 1).
  await btn(page, 'חזרה למסך הראשי').click();
  const unlocked = await page.waitForSelector('[data-testid="unit-unit-2"][data-unlocked="true"]', { timeout: 5000 }).then(() => true, () => false);
  check('Unit 2 unlocked for learner 1', unlocked);
  await openLearner(page, 'learner-lion', 'unit-2');
  guard = 0;
  const unit2Kinds = new Set();
  while (guard++ < 200) {
    const { id, kind } = await stepInfo(page);
    if (kind === 'complete') break;
    if (id.includes('.review.')) unit2Kinds.add('review');
    unit2Kinds.add(kind);
    await doStep(page);
  }
  check('learner 1 completed Unit 2', (await stepInfo(page)).kind === 'complete', `${guard} steps`);
  check('Unit 2 includes review, listening, letters, blending, decoding and spelling', ['review', 'listenChoose', 'learnGrapheme', 'soundChoose', 'blendDemo', 'decodeChoose', 'spell'].every((k) => unit2Kinds.has(k)));
  data = await readDb(page);
  const u2 = data.attempts.filter((a) => a.learnerId === 'learner-lion' && a.lessonId === 'unit-2' && a.mode === 'assessment');
  check('Unit 2 assessment evidence stored per skill', new Set(u2.map((a) => a.skill)).size === 4 && u2.every((a) => a.independent && a.correct), `${u2.length} items`);

  // Learner 1 continues into Unit 3 (c, g, k).
  await btn(page, 'חזרה למסך הראשי').click();
  await page.waitForSelector('[data-testid="unit-unit-3"][data-unlocked="true"]', { timeout: 5000 });
  await openLearner(page, 'learner-lion', 'unit-3');
  guard = 0;
  while (guard++ < 200) {
    if ((await stepInfo(page)).kind === 'complete') break;
    await doStep(page);
  }
  check('learner 1 completed Unit 3', (await stepInfo(page)).kind === 'complete', `${guard} steps`);
  const u3 = (await readDb(page)).attempts.filter((a) => a.learnerId === 'learner-lion' && a.lessonId === 'unit-3' && a.mode === 'assessment');
  check('Unit 3 assessment evidence stored per skill', new Set(u3.map((a) => a.skill)).size === 4, `${u3.length} items`);

  // Learner 1 continues through Units 4–13 (heart words, digraphs, sentences).
  const seen = { heart: false, digraph: false, readSentence: false, buildSentence: false, sentenceLtr: true };
  for (let n = 4; n <= 13; n++) {
    await btn(page, 'חזרה למסך הראשי').click();
    await page.waitForSelector(`[data-testid="unit-unit-${n}"][data-unlocked="true"]`, { timeout: 5000 });
    await openLearner(page, 'learner-lion', `unit-${n}`);
    guard = 0;
    while (guard++ < 200) {
      const { kind } = await stepInfo(page);
      if (kind === 'complete') break;
      if (kind === 'learnWord' && (await page.getByTestId('heart-note').isVisible())) seen.heart = true;
      if (kind === 'learnGrapheme' && (await page.getByTestId('digraph-note').isVisible())) seen.digraph = true;
      if (kind === 'readSentence') {
        seen.readSentence = true;
        const dir = await page.locator('[data-testid="read-sentence"] [lang="en"]').getAttribute('dir');
        if (dir !== 'ltr') seen.sentenceLtr = false;
        if (n === 9 && !seen.shot1) {
          if (process.env.E2E_SHOTS) await page.screenshot({ path: join(process.env.E2E_SHOTS, 'read-sentence.png') });
          seen.shot1 = true;
        }
      }
      if (kind === 'buildSentence') {
        seen.buildSentence = true;
        if (n === 9 && !seen.shot2) {
          if (process.env.E2E_SHOTS) await page.screenshot({ path: join(process.env.E2E_SHOTS, 'build-sentence.png') });
          seen.shot2 = true;
        }
      }
      await doStep(page);
    }
    const done = (await stepInfo(page)).kind === 'complete';
    const shown = await page.locator('[data-testid="evidence-summary"] li').count();
    check(`learner 1 completed Unit ${n}`, done && shown === 5, `${guard} steps, ${shown} skills shown`);
  }
  // Oral conversation units (phrases heard, meaning chosen, replies chosen).
  for (const id of ['oral-1', 'oral-2', 'oral-3', 'oral-4', 'oral-5', 'oral-6', 'oral-7', 'oral-8', 'oral-9', 'oral-10', 'oral-11', 'oral-12', 'oral-13', 'oral-14', 'oral-15', 'oral-16', 'oral-17', 'oral-18', 'oral-19', 'oral-20', 'oral-21', 'oral-22', 'oral-23', 'oral-24', 'oral-25', 'oral-26', 'oral-27', 'oral-28', 'oral-29', 'oral-30', 'oral-31', 'oral-32', 'oral-33', 'oral-34', 'oral-35', 'oral-36', 'oral-37', 'oral-38', 'oral-39', 'oral-40', 'oral-41']) {
    await btn(page, 'חזרה למסך הראשי').click();
    await page.waitForSelector(`[data-testid="unit-${id}"][data-unlocked="true"]`, { timeout: 5000 });
    await openLearner(page, 'learner-lion', id);
    guard = 0;
    while (guard++ < 200) {
      const { kind } = await stepInfo(page);
      if (kind === 'complete') break;
      if (kind === 'learnPhrase') {
        const dir = await page.locator('main [lang="en"]').first().getAttribute('dir');
        if (dir !== 'ltr') seen.sentenceLtr = false;
      }
      await doStep(page);
    }
    const shown = await page.locator('[data-testid="evidence-summary"] li').count();
    check(`learner 1 completed ${id}`, (await stepInfo(page)).kind === 'complete' && shown >= 1, `${guard} steps, ${shown} skills shown`);
  }
  const u4 = (await readDb(page)).attempts.filter((a) => a.learnerId === 'learner-lion' && a.lessonId === 'unit-4' && a.mode === 'assessment');
  check('Unit 4 assessment evidence stored for 5 skills incl. sentences', new Set(u4.map((a) => a.skill)).size === 5 && u4.every((a) => a.correct), `${u4.length} items`);
  check('heart-word note, digraph note and both sentence activities were shown', seen.heart && seen.digraph && seen.readSentence && seen.buildSentence);
  check('sentences render LTR English inside the RTL page', seen.sentenceLtr);

  // Learner 2: stop in the middle of a spelling question with one tile placed.
  await toSelect(page);
  await openLearner(page, 'learner-dolphin');
  guard = 0;
  let draftStep;
  while (guard++ < 200) {
    const { id, kind } = await stepInfo(page);
    if (kind === 'spell') {
      await doStep(page, { stopAtDraft: true });
      draftStep = id;
      break;
    }
    await doStep(page);
  }
  await page.waitForTimeout(300); // let the draft write finish

  // Learner 3 must be untouched.
  await toSelect(page);
  const eagleStatus = await page.locator('[data-testid="learner-learner-eagle"] [data-testid="learner-status"]').textContent();
  check('learner 3 unaffected by learners 1 and 2', /שיעור 1 · עוד לא התחלנו/.test(eagleStatus ?? ''), eagleStatus);
  await page.locator('[data-testid="learner-learner-eagle"] button').first().click();
  await page.locator('[data-testid="unit-unit-1"] button').waitFor(); // unit states loaded
  check('Unit 2 still locked for learner 3', (await page.getAttribute('[data-testid="unit-unit-2"]', 'data-unlocked')) === 'false');
  await btn(page, 'חזרה לבחירת לומד').click();

  // Browser restart.
  await context.close();
  context = await launch();
  page = context.pages()[0] ?? (await context.newPage());
  await page.goto(BASE);
  await openLearner(page, 'learner-dolphin');
  const resumed = await stepInfo(page);
  const slotText = (await page.getByTestId('spell-slots').textContent())?.trim();
  check('resume after browser restart returns to the same step', resumed.id === draftStep, resumed.id);
  check('spelling draft (tile choice) restored after restart', slotText?.length === 1, `slot="${slotText}"`);

  // Offline: reload with network disabled, then play audio.
  await toSelect(page);
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('[data-testid="learner-learner-lion"]', { timeout: 15000 });
  check('offline: app shell reloads with network disabled', true);
  const offlineState = await page.getAttribute('[data-testid="offline-status"]', 'data-offline-state', { timeout: 10000 });
  await page.waitForSelector('[data-offline-state="ready"]', { timeout: 15000 }).catch(() => {});
  check('offline: readiness still "ready" while offline', (await page.getAttribute('[data-testid="offline-status"]', 'data-offline-state')) === 'ready', offlineState);
  await openLearner(page, 'learner-dolphin');
  await page.evaluate(() => delete document.documentElement.dataset.lastAudio);
  await page.getByTestId('prompt-audio').click();
  await page.waitForFunction(() => document.documentElement.dataset.lastAudio, null, { timeout: 10000 }).catch(() => {});
  const played = await page.evaluate(() => document.documentElement.dataset.lastAudio);
  check('offline: audio decoded and played from cache', !!played && played.startsWith('word.'), played);
  const audioError = await page.getByText('השמע לא נטען').count();
  check('offline: no audio error shown', audioError === 0);
  // Finish learner 2 offline.
  guard = 0;
  while (guard++ < 200) {
    const { kind } = await stepInfo(page);
    if (kind === 'complete') break;
    await doStep(page);
  }
  check('learner 2 completed the lesson offline after resume', (await stepInfo(page)).kind === 'complete');
  // Learner 3: full lesson on their own profile (still offline).
  await toSelect(page);
  await openLearner(page, 'learner-eagle');
  guard = 0;
  let reloadChecked = false;
  while (guard++ < 200) {
    const { id, kind } = await stepInfo(page);
    if (kind === 'complete') break;
    if (!reloadChecked && id.includes('.assess.listening.')) {
      // Regression: reload after answering an assessment item must not allow a second "first response".
      reloadChecked = true;
      const target = id.split('.').slice(-2).join('.');
      await page.locator(`button[data-option="${target}"]`).click();
      await btn(page, 'להמשיך').waitFor();
      await page.reload();
      await openLearner(page, 'learner-eagle');
      const again = await stepInfo(page);
      const feedback = await page.getByRole('status').textContent();
      const optionsDisabled = await page.locator('button[data-option]').evaluateAll((els) => els.every((e) => e.disabled));
      const count = (await readDb(page)).attempts.filter((a) => a.learnerId === 'learner-eagle' && a.stepId === id).length;
      check('reload on an answered item: same step, no re-answering, one attempt stored', again.id === id && optionsDisabled && count === 1, `${feedback}; attempts=${count}`);
      await btn(page, 'להמשיך').click();
      await page.waitForFunction((prev) => document.querySelector('main')?.getAttribute('data-step-id') !== prev, id);
      continue;
    }
    await doStep(page);
  }
  check('learner 3 completed the lesson on a separate profile', (await stepInfo(page)).kind === 'complete');
  // Backup and restore through the real UI (still offline).
  await toSelect(page);
  const eagleBefore = (await readDb(page)).attempts.filter((a) => a.learnerId === 'learner-eagle').length;
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'גיבוי התקדמות: נשר' }).click(),
  ]);
  const backupPath = await download.path();
  page.once('dialog', (d) => d.accept());
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'שחזור מגיבוי: נשר' }).click()]);
  await chooser.setFiles(backupPath);
  await page.getByText('ההתקדמות של נשר שוחזרה.').waitFor();
  const eagleAfter = (await readDb(page)).attempts.filter((a) => a.learnerId === 'learner-eagle').length;
  check('backup downloaded and restored for the same learner', eagleAfter === eagleBefore && eagleBefore > 0, `${eagleBefore} attempts`);
  const dolphinBefore = (await readDb(page)).attempts.filter((a) => a.learnerId === 'learner-dolphin').length;
  const [chooser2] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'שחזור מגיבוי: דולפין' }).click()]);
  await chooser2.setFiles(backupPath);
  await page.getByText('הקובץ הזה לא מתאים ללומד הזה').waitFor();
  const dolphinAfter = (await readDb(page)).attempts.filter((a) => a.learnerId === 'learner-dolphin').length;
  check("restoring one learner's backup into another is refused, nothing changed", dolphinAfter === dolphinBefore);

  // Keyboard/screen reader: a new step moves focus to its heading.
  await openLearner(page, 'learner-eagle', 'unit-1');
  const focused = await page.evaluate(() => document.activeElement?.tagName);
  check('step heading receives focus on open', focused === 'H2', focused);

  data = await readDb(page);
  const sessionsByLearner = Object.groupBy(data.sessions, (s) => s.learnerId);
  check(
    'isolation: each learner has only their own sessions and attempts',
    sessionsByLearner['learner-lion']?.length === 54 && // one per completed unit (1–13 and 41 oral)
      ['learner-dolphin', 'learner-eagle'].every((l) => sessionsByLearner[l]?.length === 1) &&
      data.attempts.every((a) => data.sessions.find((s) => s.id === a.sessionId)?.learnerId === a.learnerId),
  );
  check('no uncaught page errors', consoleErrors.length === 0, consoleErrors.join('; '));
} catch (err) {
  const where = await context?.pages()[0]?.locator('main').evaluate((m) => m.getAttribute('data-step-id') + ' | ' + m.innerText.replace(/\s+/g, ' ').slice(0, 300)).catch(() => 'n/a');
  check('e2e run completed without exception', false, `${err.message.split('\n').slice(0, 3).join(' ')} @ ${where}`);
} finally {
  await context?.close().catch(() => {});
  stopServer();
  rmSync(profileDir, { recursive: true, force: true });
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
