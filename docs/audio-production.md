# Audio production (General American English)

Status 2026-11-24: all 42 clips are **placeholder tones** (not speech). Nothing is approved.
This page is engineering and licensing analysis, **not legal advice**.

## Requirement

Every clip in `src/content/audio-manifest.json` must be General American speech that may be
bundled in an offline web app, redistributed to other families, and used in a future commercial
product, with evidence for each clip.

Current inventory: 12 grapheme sounds (c and k share /k/), 12 letter names, 18 words. No
English instructional sentences (Hebrew instruction audio is deferred).

## Candidates (bounded to three)

Verification was done by web search listings and GitHub files. Hugging Face pages could not be
opened from this environment (host blocked), so model-card claims below are "per listing".

| Question | A. Human recordings (consenting GA speaker) | B. Piper + `en_US-ljspeech` voice | C. Kokoro-82M |
|---|---|---|---|
| Code / tool license | n/a (any recorder; ffmpeg for processing) | Engine: original `rhasspy/piper` MIT (archived 2025-10); successor `OHF-Voice/piper1-gpl` GPL-3.0. Uses espeak-ng (GPL-3.0). Dev-time only, not shipped. | `hexgrad/kokoro` Apache-2.0, `hexgrad/misaki` Apache-2.0 (LICENSE files verified on GitHub). espeak-ng GPL fallback, dev-time only. |
| Model-weight license | n/a | Voice repo `rhasspy/piper-voices` tagged MIT; voice MODEL_CARD lists dataset license "public domain" (per listing) | Apache-2.0 (model-card metadata per listing; README says "Apache-licensed weights") |
| Voice / speaker rights | Obtained directly: written release from the speaker (e.g. CC0 dedication or assignment) | LJ Speech: recordings by Linda Johnson for LibriVox; keithito.com states text, audio and annotations are public domain (per listing) | Unknown per voice: VOICES.md not readable here |
| Training data / likeness | None (no model) | Single real speaker; dataset public domain; **right of publicity / voice-likeness for a synthetic voice of a real person is an unanswered legal question** | Mirrors of the card state permissive/non-copyrighted data incl. CC BY datasets (attribution) and **synthetic audio from closed commercial TTS providers** — conflicting/unverified; possible upstream terms-of-service issues |
| Generated-output terms | Determined by the release | No output restriction found; GPL does not generally cover program output (GNU FAQ, per mirrors) | No output restriction found in readable license texts |
| Commercial use | Yes, if the release says so | Probably yes (PD data + MIT/GPL dev tools), subject to the likeness question | Weights yes (Apache-2.0); **provenance of training audio unresolved** |
| Isolated phonemes (stops without schwa) | **Yes**, with a trained speaker | Not reliable (TTS trained on words/sentences) | Not reliable (same) |
| Cost / effort | $0 with a volunteer; ~1–2 h recording + review | $0; needs ~60–120 MB voice download + Python package (owner approval) | $0; ~330 MB weights + torch (owner approval) |

Sources: [Kokoro model card](https://huggingface.co/hexgrad/Kokoro-82M) ·
[kokoro LICENSE](https://raw.githubusercontent.com/hexgrad/kokoro/main/LICENSE) ·
[misaki LICENSE](https://raw.githubusercontent.com/hexgrad/misaki/main/LICENSE) ·
[Kokoro espeak discussion #50](https://huggingface.co/hexgrad/Kokoro-82M/discussions/50) ·
[Piper LJSpeech MODEL_CARD](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/high/MODEL_CARD) ·
[Piper voices licensing discussion #271](https://github.com/rhasspy/piper/discussions/271) ·
[piper1-gpl releases](https://github.com/OHF-Voice/piper1-gpl/releases) ·
[LJ Speech dataset](https://keithito.com/LJ-Speech-Dataset/) ·
[GNU GPL FAQ (v2)](https://www.gnu.org/licenses/old-licenses/gpl-2.0-faq).

### Unresolved legal questions

1. Voice-likeness / right of publicity for synthetic voices modelled on a real person (B; possibly C).
2. Kokoro training-data provenance, especially synthetic audio from closed providers (C).
3. Whether CC BY training data creates attribution duties for generated output (C) — probably not, unverified.
4. Per-voice terms for Kokoro voices (VOICES.md unread) (C).
5. For A: the release wording (CC0 vs. licence to the project) — owner decision; keep the signed release.

### Recommendation (engineering view)

- **Phoneme clips (12): human recordings (A)** — the only option that can meet the "no added
  vowel" requirement for stops; also the clearest rights.
- **Letter names and words (30): A as well**, unless the owner wants TTS for scale. If TTS is
  wanted later, B (public-domain data) is the lower-licensing-risk option; C sounds more natural
  but carries more provenance uncertainty. Both need owner approval to install/download.
- Recording 42 short clips is small; a single consistent speaker for everything also avoids voice
  mismatches between phonemes and words.

## Validation set (for evaluating any source)

| Group | Clips | What to listen for |
|---|---|---|
| Stop consonants | phoneme t, p, d, c/k, g | No audible vowel after the release ("tuh"); burst audible; /p t k/ aspirated, /d g/ voiced but short |
| Continuants | phoneme s, m, n | Held ~0.4–0.8 s, no vowel added |
| Vowels | phoneme a /æ/, i /ɪ/, o /ɑ/ | /æ/ not /ɛ/ or Hebrew /a/; /ɪ/ not /i/; /ɑ/ open and unrounded, not /oʊ/ or /ɒ/ |
| Letter names | all 12 (ess, ay, tee, pee, eye, em, en, oh, dee, see, gee, kay) | Standard GA names; not the letter sound |
| Contrast words | map/mop, sit/sat, sad/sat, kid/kit, cap/gap, pin | Vowel and final-consonant contrasts clearly audible; citation form, one word |

Technical acceptance (checked by `npm run audio:check`): MP3, mono, 22.05–48 kHz, 0.05–4 s.
`replace` trims silence and normalises loudness automatically.

## Reviewer procedure (fluent General American listener)

1. Listen to each clip at least twice, on headphones and on laptop speakers, in random order.
2. **Reject** if: wrong sound or word; added vowel after a consonant; wrong vowel quality (table
   above); non-GA variant; clipped start/end; noise, echo or distortion; inconsistent voice or
   loudness versus the rest of the set.
3. Record the decision per clip:
   `npm run audio -- review <id> --reviewer "<name>" --result approve|reject --notes "<reason>"`.
4. After licensing evidence is recorded for the clip (replace `--license ... --evidence ...`),
   `npm run audio -- approve <id>`. Only approved clips count toward release.

Generated audio is never marked reviewed automatically.

## Workflow (owner records everything; decision 2026-11-24)

1. Read `docs/audio-recording-script.md`, record the three files on a phone, ZIP them, upload the ZIP.
2. `npm run audio -- import-recordings recordings.zip --speaker "<name>"` — splits each section at the
   pauses, refuses on a wrong clip count or uncertain boundaries, imports as **generated**.
   Fix a section with `--segments-<section> "start-end,..."` (times printed by `--dry-run`).
3. `npm run audio -- review-sheet` → open `audio-review/index.html`, listen, then
   `npm run audio -- review <id> --reviewer "<name>" --result approve|reject` and `npm run audio -- approve <id>`.
4. `npm run build:release:unit1` (Unit 1 only) or `npm run build:release` (all units).

Manual per-file commands (still available):

```bash
npm run audio -- status                       # status of every clip
npm run audio -- script > docs/audio-recording-script.md   # printable list for the speaker
npm run audio -- import-dir ~/takes --source human-recording --speaker "<name>" \
  --license "CC0-1.0 (speaker release)" --evidence "<where the signed release is kept>"   # files named <id>.wav
npm run audio -- replace word.map take3.wav --source human-recording \
  --speaker "<name>" --license "CC0-1.0 (speaker release)" --evidence "<where the signed release is kept>"
npm run audio -- review word.map --reviewer "<name>" --result approve
npm run audio -- approve word.map
npm run audio:check                           # dev check (placeholders allowed); also runs in `npm run build`
npm run build:release                         # refuses to build unless every clip is approved with evidence
```

Replacing a clip keeps its path, so lesson content, the offline cache list and learner data are
unaffected; the next build gives the service worker a new cache version automatically.
Experimental audio must stay outside `public/audio/` until it goes through `replace`.
