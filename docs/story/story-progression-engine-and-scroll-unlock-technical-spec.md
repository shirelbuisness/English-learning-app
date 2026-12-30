# Story progression engine and scroll unlock: technical spec

Status: **proposal, not implemented.** Decisions marked **[OWNER]** need approval under CLAUDE.md.
Covers logic and data only. No visual style or screen layout is chosen here.
Content source: `chapter-1-full-script-the-voice-calls.md`, `chapters-2-and-3-scene-by-scene-outlines.md`.

## 1. Goals and rules

1. Scenes open because the learner finished lessons. The 54 existing units, their order and their
   prerequisites do not change.
2. English the learner must understand in a scene was already taught. A test enforces this, so
   a content mistake fails `npm test` rather than reaching a child.
3. The story never locks a lesson. A learner can always open any unit whose prerequisites are met.
4. No score gate. A unit counts when it is completed, as in `isUnitUnlocked`
   (`src/domain/progression.ts`). This replaces the ">70%" gate suggested in the Phase 3 report:
   it would be a mastery rule needing approval, and it could trap a struggling child.
5. Story answers are practice, never assessment, so they cannot create independent evidence.

## 2. Main design choice: a scene is a session

The app already stores progress as `SessionRecord.lessonId: string`, with resume, step progress,
attempts and backup. A scene can use the same path with `lessonId` = scene ID (`story-1-05`).

| | A. Scene as session (recommended) | B. New `storyProgress` table |
|---|---|---|
| Dexie schema | No change, stays at version 1 | Version 2 plus upgrade |
| Resume mid-scene | Existing `currentStepId` | New code |
| Backup and restore | Works as is: `importLearner` checks that `lessonId` is a non-empty string | Backup version 2 and import changes |
| Learner isolation | Already scoped by `learnerId` | Must be rebuilt and tested |
| Cost | Reports must separate story from lesson attempts by ID prefix | Clean separation |

**[OWNER]** approve A. It avoids a storage schema decision, but gives `lessonId` a second meaning.

`completedLessonIds(learnerId)` then returns unit IDs and scene IDs in one set. Unit unlocking is
unaffected, because units only list unit IDs as prerequisites.

## 3. Content model

New folder `src/content/story/` (plain data, no JSX): `types.ts`, `chapter1.ts`, `index.ts`.

```ts
export type SpeakerId = 'hero' | 'leo' | 'max' | 'nahum' | 'father' | 'voice' | 'dan' | 'sam' | 'yossi' | 'narrator';

/** English in a scene always points at curriculum content, or is a declared mystery line. */
export type EnglishRef =
  | { type: 'phrase' | 'word' | 'sentence'; id: string }
  | { type: 'mystery'; id: MysteryLineId };

export type MysteryLineId = 'm.can-you-hear-me' | 'm.time-has-come' | 'm.find-the-key';

export type Beat =
  | { id: string; kind: 'narration'; textHe: string }
  | { id: string; kind: 'sayHe'; speaker: SpeakerId; textHe: string }
  | { id: string; kind: 'sayEn'; speaker: SpeakerId; ref: EnglishRef; audioId?: string; preview?: boolean }
  /** Any option is fine. Optional follow-up beats per option. No attempt is recorded. */
  | { id: string; kind: 'freeChoice'; options: { id: string; textHe?: string; ref?: EnglishRef; then?: Beat[] }[] }
  /** Checked question. acceptIds may hold several right answers. */
  | { id: string; kind: 'check'; check: StoryCheck };

export type StoryCheck =
  | { type: 'reply'; promptId: string; acceptIds: string[]; optionIds: string[] }   // hear, choose a phrase by ear
  | { type: 'meaning'; phraseId: string; optionIds: string[] }                      // hear, choose the Hebrew
  | { type: 'readWord'; wordId: string; optionIds: string[] }                       // read, choose the picture
  | { type: 'readSentence'; sentenceId: string; optionIds: string[] };              // read, choose the Hebrew

export interface StoryScene {
  id: string;                    // "story-1-05"; stable, never reused
  chapter: number;
  order: number;
  titleHe: string;
  requiredUnitIds: string[];     // the new anchor unit(s); [] for scenes 1-3, 16, 17
  requiredSceneIds: string[];    // normally the previous scene
  beats: Beat[];
  reward?: { fragmentIds?: string[]; itemIds?: string[] };
}
```

- `sayEn.audioId` is optional. Without it, the scene plays the phrase's existing clip, so Chapter 1
  runs before character voices exist. The three mystery lines need new clips.
- `preview: true` marks taught-later English that is only overheard (scene 1.2 plays "hello" before
  `oral-1`). A preview line can never appear in a check.
- Scenes 1.16 and 1.17 have no new anchor unit. They depend on the previous scene.

## 4. Gating by learned vocabulary

Known content comes from completed units. `src/domain/story.ts`, pure functions:

```ts
export interface Known { words: ReadonlySet<string>; sentences: ReadonlySet<string>; phrases: ReadonlySet<string> }

export function knownFrom(units: Unit[], completed: ReadonlySet<string>): Known;

export type SceneState = 'locked' | 'open' | 'done';
export function sceneState(scene: StoryScene, completed: ReadonlySet<string>): SceneState {
  if (completed.has(scene.id)) return 'done';
  const ready = [...scene.requiredUnitIds, ...scene.requiredSceneIds].every((id) => completed.has(id));
  return ready ? 'open' : 'locked';
}

/** What to do next: the first open scene, else the first missing unit of the next scene. */
export function nextAction(scenes: StoryScene[], completed: ReadonlySet<string>):
  | { kind: 'scene'; sceneId: string }
  | { kind: 'unit'; unitId: string }
  | { kind: 'chapterDone' };
```

**Vocabulary is checked twice, for different reasons:**

1. **At build time** (`findStoryGateViolations`, run by tests). For each scene, walk
   `requiredSceneIds` back to the start, collect every `requiredUnitIds`, and build `Known` from
   those units. Report a violation when:
   - a non-preview English reference is not in `Known`;
   - any prompt, accepted answer or option in a check is not in `Known`;
   - a check has fewer than 3 options, or no wrong option;
   - a mystery line is used in a check;
   - a scene requires a unit whose prerequisites are not already required earlier.
2. **At run time** only `sceneState`. Because the build-time check proves the required units cover
   the vocabulary, no per-word test is needed while a child plays.

`nextAction` returns the missing unit in listed order. A learner who finished units before the
story existed sees the scenes open one after another, without repeating lessons.

## 5. From scene to steps

`buildScenePlan(scene): Step[]` returns steps with stable IDs (`story-1-05.b3`), so the existing
session, resume and attempt code applies. Three kinds are added to the `Step` union in
`src/domain/lessonPlan.ts`: `storyBeat`, `storyChoice` and `storyCheck`, plus the existing
`complete`.

Checks do not reuse the `chooseReply` step directly. `buildQuestion` picks one of a phrase's
`replyIds` at random as the answer, while a scene needs a specific one: in scene 1.16 Dan points at
the hat, so only "it is a hat" fits, although "it is a book" is also a valid reply in `oral-15`.
`storyCheck` therefore carries its own `acceptIds`.

| Check | Skill recorded | Option source |
|---|---|---|
| `reply` | `replies` | phrases, by ear |
| `meaning` | `phrases` | Hebrew meanings |
| `readWord` | `decoding` | pictures (picture words only) |
| `readSentence` | `sentences` | Hebrew meanings |

All use `mode: 'practice'`, `requiredCorrect: 1`, `maxRounds: 1`, so `applyAnswer` still gives the
reveal after two mistakes and a scene can never block a child. No new `Skill` value is needed, so
the two `SKILLS` lists stay as they are.

`up` (scene 1.13) is a function word with no picture. It is shown next to `sun`; only `sun` and the
Hebrew "when do we leave" choice are checked.

## 6. Scroll unlock

```ts
export interface ScrollFragment {
  id: string;            // "scroll-1-3"
  chapter: number;
  order: number;
  unitId: string;        // the unit that makes it readable
  sceneId: string;       // the scene that places it on the scroll
  refs: { type: 'word' | 'sentence'; id: string }[];
}
export type FragmentState = 'sealed' | 'readable' | 'read';
```

State is **computed, never stored**, from the same completed set:

| State | Condition | Meaning |
|---|---|---|
| `sealed` | `unitId` not completed | Something is written, but it cannot be read yet |
| `readable` | `unitId` completed, `sceneId` not | Ready to be read in the scene |
| `read` | `sceneId` completed | On the scroll, can be replayed any time |

Nothing can drift out of step, a restored backup gives the right scroll, and one learner's scroll
cannot leak into another's. How a sealed line looks is a design decision left open.

Chapter 1 fragments:

| Fragment | Unit | Scene | Content |
|---|---|---|---|
| `scroll-1-1` | `unit-1` | `story-1-05` | mat, tap, map |
| `scroll-1-2` | `unit-2` | `story-1-07` | pot, pin, dot |
| `scroll-1-3` | `unit-3` | `story-1-09` | gap, dig, kid, kit |
| `scroll-1-4` | `unit-4` | `story-1-11` | ten men sat. / a kid sat. / a pen. |
| `scroll-1-5` | `unit-5` | `story-1-13` | ten cups. / the men cut nuts. / the men sat up. / sun, up |
| `scroll-1-6` | `unit-6` | `story-1-15` | the bag is big. / the sun is hot. / the hat is big. / the kid is sad. |

**First message tracker.** The opening message has six lines. Three are phrases from `oral-1`; the
three mystery lines stay blank. Scene 1.17 replays it and shows which lines are known, using the
same `Known` set. A mystery line is explained in Hebrew when its `explainedBySceneId` is completed
(for the key: scene 2.9).

## 7. Changes to existing files

| File | Change |
|---|---|
| `src/content/story/*` | New. Types, scenes, fragments, accessors |
| `src/domain/story.ts` | New. `knownFrom`, `sceneState`, `nextAction`, `fragmentState`, `buildScenePlan`, `findStoryGateViolations` |
| `src/domain/lessonPlan.ts` | Three step kinds; `isQuestionStep` includes `storyCheck` |
| `src/domain/questions.ts` | `storyCheck` case; accept any of `acceptIds` |
| `src/content/index.ts` | Export the story; `storyAudioIds()` |
| `src/App.tsx` | Include story audio in the audio notice; route to a scene |
| `src/ui/LessonScreen.tsx` | Takes a `Unit` and builds its plan inside. Extract the session logic so a scene can use it |
| `src/ui/LearnerSelect.tsx` | Prefer `nextAction` for "current" |
| `src/storage/*` | No change with option A |
| `src/content/audio-manifest.json` | Three mystery clips; character clips later |
| `e2e/lesson.e2e.mjs` | It asserts an exact session count (54 for one learner); scenes will raise it |

The architecture test needs no change: story data and logic stay in `content/` and `domain/`.

## 8. Tests

- `findStoryGateViolations` returns nothing for every scene, and does report a deliberately bad one.
- The cultural blocklist in `lessons.test.ts` also scans all story text.
- Scene IDs, beat IDs and fragment IDs are unique; required scenes form one chain with no cycle.
- `nextAction` walked from an empty set reaches `chapterDone`, visiting every scene and its units.
- `nextAction` for a learner with all 54 units completed goes straight through the scenes.
- `fragmentState` for all three states; a scene completed by one learner changes nothing for another.
- A backup with story sessions survives export and import.
- Story attempts never have `independent: true`.

## 9. Edge cases

| Case | Behaviour |
|---|---|
| Leaving mid-scene | Resumes at the saved beat |
| Scene text edited after release | Beat IDs stay stable. If a saved beat is gone, use the `LessonScreen` fallback |
| Replaying a scene | New session; the scene stays `done` |
| Unit repeated | No effect, it is already completed |
| Audio missing | Hebrew text still carries the scene; the English line is shown as text |
| Child cannot read Hebrew fluently | Not solved. There is no Hebrew audio; an adult reads along **[OWNER]** |

## 10. Size and order of work

Chapter 1 uses 12 units, which build **421 lesson steps** today (measured with `buildLessonPlan`).
The Phase 3 report estimated 90 to 120 minutes for 14 units without measuring. Lesson time is still
unmeasured, so plan for several sittings and time it with the children.

1. Story types, `story.ts` and tests, with scenes 1.1 to 1.5 as data.
2. Session logic extracted from `LessonScreen`; plain scene playback without styling.
3. Scroll and first message tracker.
4. The rest of Chapter 1, after the script is approved.
5. Chosen visual design and voices.

## 11. Decisions needed **[OWNER]**

1. Option A: store a scene as a session.
2. Unit order for Chapter 1, as listed in the script.
3. Whether the story becomes the main screen or sits beside the unit list.
4. Whether Hebrew narration needs audio for the youngest learner.
