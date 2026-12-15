# English Learning App

English-learning platform for Hebrew-speaking beginners. Client-only: no backend,
no authentication, no runtime AI APIs. Learner data is stored locally in IndexedDB.

## Stack

React 19.2 · TypeScript 5.9 · Vite 7.3 · Tailwind CSS 4.3 (`@tailwindcss/vite`) ·
Dexie 4.4 · Vitest 4.1 + fake-indexeddb. Versions are pinned exactly (`.npmrc`: `save-exact`).

## Commands

```bash
npm install        # uses the committed package-lock.json
npm run dev        # dev server at http://localhost:5173
npm run build      # type-check + production build to dist/
npm test           # run unit tests once
npm run test:watch # tests in watch mode
```

Requires Node.js ≥ 20.19.

> **npm note:** npm 10 (bundled with Node 22) crashes with
> `Cannot read properties of null (reading 'edgesOut')` when it must resolve
> Vitest 4's dependency tree *without* a lockfile. Installing from the committed
> lockfile works fine. When adding or upgrading dependencies, use npm 11:
> `npx npm@11 install <pkg>`.

## Running the demo (for a parent)

```bash
npm ci          # once
npm run demo    # builds the app and opens http://localhost:4173 in the browser
```

- Use the **production build** (`npm run demo`), not `npm run dev`: offline mode is disabled in dev.
- Wait until the top badge says **"מוכן לעבודה גם ללא אינטרנט"** before going offline.
- Offline after that: reopen the same address (`http://localhost:4173`) in the same browser. Verified:
  the app opens, resumes and plays audio even after the server is stopped and the browser restarted.
  Optionally install it from the browser menu ("Install app") for a desktop icon.
- Progress is stored in this browser only. Use **"גיבוי התקדמות"** on the first screen to save a backup
  file per child, and **"שחזור מגיבוי"** to restore it.
- Audio is still **placeholder tones**, not speech (see `docs/audio-production.md`).

## Progress log

- 2026-11-23 — Unit 1 vertical slice: profiles, lesson flow, Dexie persistence, resume, offline PWA, e2e test.
- 2026-11-24 — Unit 1 Hebrew text fixes from pedagogy review (incl. no praise after a revealed answer).
  Multi-unit course: unit list per learner, a unit opens after its prerequisite is completed,
  start-of-unit review of earlier material, oral-only word support. Unit 2 (n, o /ɑ/, d) and
  Unit 3 (c, g, k) authored by `curriculum-author`, reviewed by `pedagogy-reviewer`, fixes applied.
  Same-sound letters (c/k) are never offered as wrong options or spelling distractors.
  Learner backup restore (validated, single transaction, refuses another learner's file).
  Step headings receive focus for keyboard/screen-reader users.
  All Hebrew sound hints are instructional hypotheses to validate with the learners.
  Code review fixes: a finished step can never record another attempt (reload on a feedback
  screen); resume after content changes never re-asks finished items; restore validates every field
  and recomputes the "independent" flag. Verified: 96 unit tests, 33 browser checks.

- 2026-11-24 — Owner decisions: "pig" replaced by "gap" (Unit 3); vowels e/u, daily review scheduling
  and Unit 4 deferred until real audio exists. Audio workflow: statuses placeholder → generated →
  reviewed → approved, source/license metadata per clip, `npm run audio` (status, check, replace,
  import-dir, script, review, approve), `npm run build` runs the audio check, `npm run build:release`
  refuses unapproved audio. Licensing comparison and reviewer procedure: `docs/audio-production.md`.

- 2026-11-24 — Demo preparation: verified project backup; disabled "continue" buttons now explain
  in Hebrew what to do; the app asks the browser to keep its storage; `npm run demo`; flaky
  attempt-ordering test fixed; offline use verified with the server stopped.

- 2026-11-24 — Recording workflow: `docs/audio-recording-script.md` (3 phone recordings, 41 utterances →
  42 clips), `npm run audio -- import-recordings <zip>` (silence split, count check, uncertain-boundary
  refusal, manual `--segments-*`, shared /k/ for c and k, imports as generated), `review-sheet`
  (audio-review/index.html), `check --release --unit unit-1`. Tested with synthetic recordings.

- 2026-12 — Units 4–13 (content-team plan approved by the owner): e, u, h, b, r, f, l, ll, ck, sh,
  ch, th, w, x; heart words, function words and sentence reading/building; generated Hebrew lesson
  plans and TTS script; cultural blocklist, sentence-decodability and lesson-design tests; "pat"
  explanation and picture no longer use a dog. Audio for Units 4–13 is placeholder tones until
  generated and reviewed.

## Course (Units 1–13)

- Three local learner profiles (no accounts), Hebrew RTL interface, General American English content.
  Learner profiles: Haredi Hebrew-speaking boys aged 8, 10 and 13 with very little English — one
  programme, with pace and practice adapted per learner (see each lesson's profile notes).
- Units: 1 (s a t p i m), 2 (n o d), 3 (c g k), 4 (e), 5 (u), 6 (h b), 7 (r f), 8 (l ll), 9 (ck),
  10 (sh), 11 (ch), 12 (th), 13 (w x). Each unit opens after the previous one is completed.
- From Unit 4: heart words (a, the, is, I, his) learned whole; words without pictures (in, on, big…);
  short sentences read for meaning (choose the Hebrew) and built from word tiles; a fifth evidence
  skill, "sentences". Teacher lesson plans: `docs/curriculum/lessons-04-13.md`; AI voice script:
  `docs/audio-tts-script.md` (both generated by `npm run docs:curriculum`; the build fails if stale).
- Lesson flow (per unit, after a short review of earlier units): word meaning and listening → letters s, a, t, p, i, m (sound vs. name) → guided
  blending and decoding (a word appears only after all its letters were taught) → spelling with
  on-screen letter tiles → independent assessment of listening, letter–sound, decoding and spelling.
- Every attempt is stored locally (Dexie/IndexedDB) with skill, mode, first-response and
  assistance flags; skills are never combined into one score. Sessions resume where they stopped.
- Offline: the build generates `sw.js` and `precache-manifest.json` (see `scripts/precache-plugin.mjs`).
  "Ready offline" is shown only when every listed file is in the cache. Updates install in the
  background and are applied from the learner-selection screen, never during a lesson.

### Audio

`src/content/audio-manifest.json` lists every clip (ID, path, voice, type, source, license, review
status). The bundled files are **development placeholder tones, not speech**; the app shows a notice
until all clips are `approved`. Use `npm run audio -- replace|import-dir|review|approve` (see
`docs/audio-production.md`); paths never change, so no code changes are needed.
`npm run audio:placeholders` regenerates tones only for entries still marked `placeholder`.

### Tests

```bash
npm test            # unit + storage tests (Vitest, fake-indexeddb)
npm run build && npm run test:e2e   # real-browser test of the built app (requires Playwright + Chromium)
```

## Development guardrails

- `CLAUDE.md`: project rules for AI-assisted development (architecture, privacy,
  offline-first, verification, git workflow, approval rules).
- `docs/educational-principles.md`: binding educational principles.
- `.claude/agents/`: `curriculum-author`, `pedagogy-reviewer`, `code-reviewer`.
- `.claude/skills/`: `/add-lesson`, `/verify-milestone`.
- CI (`.github/workflows/ci.yml`): `npm ci`, typecheck, test, build.

## Architecture rules

```
src/
  domain/    Pure TypeScript educational logic. Must not import React, Dexie or ui/.
  content/   Curriculum as typed data (added in a later milestone).
  storage/   Dexie/IndexedDB access; every record keyed by learnerId (later milestone).
  ui/        React components. Display only — no grading or mastery logic.
  test/      Test setup (fake-indexeddb).
```

Dependency direction: `ui → domain, content, storage`. Never the reverse.

## Hebrew RTL / English LTR

- `index.html` sets `<html lang="he" dir="rtl">`.
- All English shown to the learner is wrapped in `<En>` (`src/ui/En.tsx`), which
  renders `dir="ltr" lang="en"` so it is bidi-isolated and punctuation stays correct.
- Use logical Tailwind utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`)
  instead of left/right ones.
