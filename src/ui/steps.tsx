import { Fragment, useEffect, useMemo, useState, type ReactElement } from 'react';
import { getDialogue, getDialogueQuestion, getGrapheme, getPhrase, getSentence, getWord, lessonContext, units, wordKind, type Unit } from '../content/index.ts';
import { summarizeEvidence, SKILLS, type SkillEvidence } from '../domain/evidence.ts';
import type { QuestionStep, Step } from '../domain/lessonPlan.ts';
import { buildQuestion, questionSeed, type ChoiceQuestion, type SpellQuestion } from '../domain/questions.ts';
import type { AttemptFacts, StepProgress } from '../domain/stepProgress.ts';
import { createTileState, isSpellingCorrect, spelledText, tileReducer, type TileAction } from '../domain/tiles.ts';
import { playAudio, playSequence } from './audio.ts';
import { Button, Feedback, PlayButton, StepFrame } from './components.tsx';
import { En } from './En.tsx';
import { correctFeedback } from './feedback.ts';
import { Illustration } from './Illustration.tsx';
import { repo } from './store.ts';
import { he } from './strings.he.ts';

export interface LessonActions {
  learnerId: string;
  sessionId: string;
  unit: Unit;
  goNext: () => Promise<void>;
  answer: (
    step: QuestionStep,
    response: string,
    correct: boolean,
    itemId: string,
    extra?: Partial<StepProgress>,
  ) => Promise<{ next: StepProgress; attempt: AttemptFacts } | undefined>;
  useHint: (step: QuestionStep) => Promise<void>;
  saveDraft: (step: QuestionStep, tileIds: string[]) => void;
  restart: () => Promise<void>;
  exit: () => void;
}

interface StepProps {
  step: Step;
  progress: StepProgress;
  actions: LessonActions;
}

export function StepView({ step, progress, actions }: StepProps) {
  switch (step.kind) {
    case 'intro':
      return <IntroStep actions={actions} />;
    case 'learnWord':
      return <LearnWordStep wordId={step.wordId} actions={actions} />;
    case 'learnGrapheme':
      return <LearnGraphemeStep graphemeId={step.graphemeId} actions={actions} />;
    case 'learnPhrase':
      return <LearnPhraseStep phraseId={step.phraseId} actions={actions} />;
    case 'playDialogue':
      return <PlayDialogueStep dialogueId={step.dialogueId} actions={actions} />;
    case 'blendDemo':
      return <BlendStep wordId={step.wordId} actions={actions} />;
    case 'assessmentIntro':
      return <InfoStep title={he.assessmentIntro.title} lines={he.assessmentIntro.body} actions={actions} />;
    case 'complete':
      return <CompleteStep actions={actions} />;
    case 'spell':
    case 'buildSentence':
      return <RoundHost step={step} progress={progress} actions={actions} Round={SpellRound} />;
    default:
      return <RoundHost step={step} progress={progress} actions={actions} Round={ChoiceRound} />;
  }
}

/** Renders "{w}" placeholders in a Hebrew sentence as LTR English. */
function WithEnglish({ text, word }: { text: string; word: string }) {
  const parts = text.split('{w}');
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {part}
          {i < parts.length - 1 && <En className="font-bold">{word}</En>}
        </Fragment>
      ))}
    </>
  );
}

function ContinueButton({ actions, disabled, waitingHint }: { actions: LessonActions; disabled?: boolean; waitingHint?: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        disabled={disabled || busy}
        onClick={async () => {
          setBusy(true);
          await actions.goNext();
          setBusy(false);
        }}
      >
        {he.continue}
      </Button>
      {/* Explains a disabled button, so a child is never stuck without knowing why. */}
      {disabled && waitingHint && (
        <p className="text-base text-slate-600" data-testid="continue-hint">
          {waitingHint}
        </p>
      )}
    </div>
  );
}

function IntroStep({ actions }: { actions: LessonActions }) {
  const [tried, setTried] = useState(false);
  const { unit } = actions;
  // Oral units (conversation phrases and/or dialogues) have no letters course of their own.
  const oral = unit.graphemes.length === 0;
  const phraseCount = unit.phrases?.length ?? 0;
  const dialogueCount = unit.dialogues?.length ?? 0;
  const newWords = unit.words.length;
  const firstClip = unit.phrases?.length
    ? unit.phrases[0]!.audioId
    : unit.dialogues?.length
      ? getPhrase(unit.dialogues[0]!.lines[0]!.phraseId).audioId
      : unit.words[0]!.audioId;
  return (
    <StepFrame title={he.intro.title(unit.titleHe)}>
      {!oral && <En className="text-4xl font-bold tracking-widest">{unit.graphemes.map((g) => g.letter).join(' ')}</En>}
      <div className="space-y-2 text-xl">
        {(oral
          ? he.intro.oralBody(phraseCount, dialogueCount, !!unit.review)
          : he.intro.body(newWords, unit.graphemes.length, !!unit.review)
        ).map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
      <p className="text-lg">{he.intro.tryButton}</p>
      <PlayButton assetIds={[firstClip]} onPlayed={() => setTried(true)} />
      <ContinueButton actions={actions} disabled={!tried} waitingHint={he.waitHint.listen} />
    </StepFrame>
  );
}

function InfoStep({ title, lines, actions }: { title: string; lines: string[]; actions: LessonActions }) {
  return (
    <StepFrame title={title}>
      <div className="space-y-2 text-xl">
        {lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
      <ContinueButton actions={actions} />
    </StepFrame>
  );
}

function LearnWordStep({ wordId, actions }: { wordId: string; actions: LessonActions }) {
  const word = getWord(wordId);
  const [heard, setHeard] = useState(false);
  // Hebrew support fades in later units: the explanation is shown on request (heart words always).
  const [explained, setExplained] = useState(false);
  const showExplanation = explained || actions.unit.hebrewHelp !== 'onRequest' || wordKind(word) === 'heart';
  useEffect(() => {
    playAudio(word.audioId).then(() => setHeard(true), () => {});
  }, [word.audioId]);
  return (
    <StepFrame
      title={wordKind(word) === 'heart' ? he.learnWord.heartTitle : he.learnWord.title}
      instruction={word.imageId ? he.learnWord.instruction : he.learnWord.instructionNoPicture}
    >
      {word.imageId && <Illustration imageId={word.imageId} className="h-40 w-40 text-slate-800" />}
      {wordKind(word) === 'heart' && (
        <p className="rounded-xl bg-rose-50 px-4 py-2 text-lg text-rose-900" data-testid="heart-note">
          <span aria-hidden="true">❤️ </span>
          {he.learnWord.heartNote}
        </p>
      )}
      <En className="text-5xl font-bold">{word.text}</En>
      <PlayButton assetIds={[word.audioId]} onPlayed={() => setHeard(true)} />
      <p className="text-2xl">
        <En className="font-bold">{word.text}</En> = {word.hebrewMeaning}
      </p>
      {showExplanation ? (
        <p className="text-xl text-slate-700" data-testid="word-explanation">
          <WithEnglish text={word.hebrewExplanation} word={word.text} />
        </p>
      ) : (
        <Button variant="secondary" onClick={() => setExplained(true)}>
          {he.learnWord.explainButton}
        </Button>
      )}
      <ContinueButton actions={actions} disabled={!heard} waitingHint={he.waitHint.listen} />
    </StepFrame>
  );
}

function LearnPhraseStep({ phraseId, actions }: { phraseId: string; actions: LessonActions }) {
  const phrase = getPhrase(phraseId);
  const [heard, setHeard] = useState(false);
  useEffect(() => {
    playAudio(phrase.audioId).then(() => setHeard(true), () => {});
  }, [phrase.audioId]);
  return (
    <StepFrame title={he.learnPhrase.title} instruction={he.learnPhrase.instruction}>
      <En className="rounded-2xl bg-amber-50 px-8 py-3 text-4xl font-bold leading-relaxed ring-4 ring-amber-200">{phrase.text}</En>
      <PlayButton assetIds={[phrase.audioId]} onPlayed={() => setHeard(true)} />
      <p className="text-3xl" data-testid="phrase-meaning">{phrase.hebrewMeaning}</p>
      <ContinueButton actions={actions} disabled={!heard} waitingHint={he.waitHint.listen} />
    </StepFrame>
  );
}

function PlayDialogueStep({ dialogueId, actions }: { dialogueId: string; actions: LessonActions }) {
  const dialogue = getDialogue(dialogueId);
  const [heard, setHeard] = useState(false);
  const [playingIndex, setPlayingIndex] = useState(-1);
  const playAll = async () => {
    await playSequence(dialogue.lines.map((l) => getPhrase(l.phraseId).audioId), 400, setPlayingIndex).catch(() => {});
    setPlayingIndex(-1);
    setHeard(true);
  };
  // Plays the whole dialogue once automatically, like other "hear this first" steps.
  useEffect(() => {
    playAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogueId]);
  return (
    <StepFrame title={he.playDialogue.title} instruction={he.playDialogue.instruction}>
      <div className="flex w-full max-w-md flex-col gap-3" data-testid="dialogue-lines">
        {dialogue.lines.map((line, i) => {
          const phrase = getPhrase(line.phraseId);
          return (
            <div
              key={i}
              data-testid={`dialogue-line-${i}`}
              className={`flex items-center gap-3 rounded-2xl p-3 ring-4 ${line.speaker === 'a' ? 'bg-sky-50 ring-sky-200' : 'bg-amber-50 ring-amber-200'} ${playingIndex === i ? '!ring-blue-500' : ''}`}
            >
              <span aria-hidden="true" className="text-2xl">
                {line.speaker === 'a' ? '🧑' : '🧒'}
              </span>
              <En className="flex-1 text-xl font-bold">{phrase.text}</En>
              <PlayButton assetIds={[phrase.audioId]} size="md" onPlayed={() => setHeard(true)} />
            </div>
          );
        })}
      </div>
      <Button onClick={playAll}>{he.playDialogue.playAll}</Button>
      <ContinueButton actions={actions} disabled={!heard} waitingHint={he.waitHint.listen} />
    </StepFrame>
  );
}

function LearnGraphemeStep({ graphemeId, actions }: { graphemeId: string; actions: LessonActions }) {
  const g = getGrapheme(graphemeId);
  // Example word the learner already knows orally: current unit first, then earlier units.
  const known = [...actions.unit.words, ...lessonContext(actions.unit).priorWordIds.map(getWord)];
  const example = known.find((w) => !w.oralOnly && w.graphemeIds.includes(g.id));
  const digraph = g.letter.length > 1;
  const [heardSound, setHeardSound] = useState(false);
  return (
    <StepFrame title={digraph ? he.learnGrapheme.digraphTitle : he.learnGrapheme.title} instruction={digraph ? he.learnGrapheme.digraphExplain : he.learnGrapheme.explain}>
      <En className="rounded-3xl bg-amber-50 px-12 py-4 text-8xl font-bold ring-4 ring-amber-200">{g.letter}</En>
      <div className="flex flex-wrap items-start justify-center gap-6">
        <div className="flex flex-col items-center gap-2">
          <PlayButton assetIds={[g.soundAudioId]} label={he.learnGrapheme.sound} onPlayed={() => setHeardSound(true)} testId="grapheme-sound" />
        </div>
        {g.nameAudioId && (
          <div className="flex flex-col items-center gap-2">
            <PlayButton assetIds={[g.nameAudioId]} label={he.learnGrapheme.name} size="md" />
          </div>
        )}
      </div>
      {digraph && (
        <p className="rounded-xl bg-sky-50 px-4 py-2 text-xl font-bold text-sky-900" data-testid="digraph-note">
          {he.learnGrapheme.digraph}
        </p>
      )}
      <p className="text-xl">{g.hebrewSoundHint}</p>
      {example && (
        <div className="flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
          <span className="text-lg">{he.learnGrapheme.example}</span>
          {example.imageId && <Illustration imageId={example.imageId} className="h-16 w-16" />}
          <En className="text-3xl">
            {example.graphemeIds.map((id, i) => (
              <span key={i} className={id === g.id ? 'font-bold text-blue-700 underline' : ''}>
                {getGrapheme(id).letter}
              </span>
            ))}
          </En>
          <PlayButton assetIds={[example.audioId]} size="md" />
        </div>
      )}
      <ContinueButton actions={actions} disabled={!heardSound} waitingHint={he.waitHint.sound} />
    </StepFrame>
  );
}

function BlendStep({ wordId, actions }: { wordId: string; actions: LessonActions }) {
  const word = getWord(wordId);
  const graphemes = word.graphemeIds.map((id) => getGrapheme(id));
  const [active, setActive] = useState(-1);
  const [blended, setBlended] = useState(false);
  const [busy, setBusy] = useState(false);
  const blend = async () => {
    setBusy(true);
    try {
      await playSequence(graphemes.map((g) => g.soundAudioId), 450, setActive);
      setActive(graphemes.length);
      await new Promise((r) => setTimeout(r, 300));
      await playAudio(word.audioId);
    } catch {
      /* audio error is shown by play buttons; still allow progress */
    } finally {
      setBlended(true);
      setBusy(false);
    }
  };
  return (
    <StepFrame title={he.blend.title} instruction={he.blend.instruction}>
      <div dir="ltr" lang="en" className="flex gap-3">
        {graphemes.map((g, i) => (
          <button
            key={i}
            type="button"
            onClick={() => playAudio(g.soundAudioId).catch(() => {})}
            className={`h-24 w-20 rounded-2xl text-6xl font-bold ring-4 transition ${
              active === i || active === graphemes.length ? 'bg-amber-200 ring-amber-400' : 'bg-white ring-slate-200'
            }`}
          >
            {g.letter}
          </button>
        ))}
      </div>
      <Button onClick={blend} disabled={busy}>
        <span aria-hidden="true">🔊 </span>
        {he.blend.play}
      </Button>
      {blended && (
        <div className="flex items-center gap-4">
          <span className="text-xl">{he.blend.result}</span>
          <En className="text-4xl font-bold">{word.text}</En>
          {word.imageId && <Illustration imageId={word.imageId} className="h-20 w-20" />}
          <span className="text-xl">= {word.hebrewMeaning}</span>
        </div>
      )}
      <ContinueButton actions={actions} disabled={!blended} waitingHint={he.waitHint.blend} />
    </StepFrame>
  );
}

interface RoundProps {
  step: QuestionStep;
  round: number;
  progress: StepProgress;
  actions: LessonActions;
  onNextRound: () => void;
}

/** Keeps the answered question on screen until the learner moves on, then shows the next round. */
function RoundHost({ step, progress, actions, Round }: StepProps & { step: QuestionStep; Round: (p: RoundProps) => ReactElement }) {
  const [shownRound, setShownRound] = useState(progress.round);
  return (
    <Round
      key={shownRound}
      step={step}
      round={shownRound}
      progress={progress}
      actions={actions}
      onNextRound={() => setShownRound(progress.round)}
    />
  );
}

function titleFor(step: QuestionStep) {
  return {
    listenChoose: he.listenChoose,
    soundChoose: he.soundChoose,
    decodeChoose: he.decodeChoose,
    spell: he.spell,
    readSentence: he.readSentence,
    buildSentence: he.buildSentence,
    listenPhrase: he.listenPhrase,
    chooseReply: he.chooseReply,
    dialogueQuestion: he.dialogueQuestion,
  }[step.kind];
}

function itemIdOf(step: QuestionStep) {
  if (step.kind === 'soundChoose') return step.graphemeId;
  if (step.kind === 'listenPhrase' || step.kind === 'chooseReply') return step.phraseId;
  if (step.kind === 'dialogueQuestion') return step.questionId;
  if (step.kind === 'readSentence' || step.kind === 'buildSentence') return step.sentenceId;
  return step.wordId;
}

function promptAudio(step: QuestionStep): string | undefined {
  if (step.kind === 'soundChoose') return getGrapheme(step.graphemeId).soundAudioId;
  // Reading must not play the word or sentence before the answer.
  if (step.kind === 'decodeChoose' || step.kind === 'readSentence') return undefined;
  if (step.kind === 'buildSentence') return getSentence(step.sentenceId).audioId;
  if (step.kind === 'listenPhrase' || step.kind === 'chooseReply') return getPhrase(step.phraseId).audioId;
  if (step.kind === 'dialogueQuestion') return undefined;
  return getWord(step.wordId).audioId;
}

function AfterAnswer({
  step,
  progress,
  actions,
  onNextRound,
  afterReveal,
  resumed,
}: {
  step: QuestionStep;
  progress: StepProgress;
  actions: LessonActions;
  onNextRound: () => void;
  afterReveal: boolean;
  /** The step was already finished before this screen opened (e.g. after a reload). */
  resumed?: boolean;
}) {
  const key = resumed ? 'assessmentDone' : correctFeedback(step.mode, afterReveal);
  return (
    <div className="flex flex-col items-center gap-3">
      <Feedback kind={key === 'revealedDone' ? 'info' : 'correct'}>{he.feedback[key]}</Feedback>
      {progress.done ? <ContinueButton actions={actions} /> : <Button onClick={onNextRound}>{he.next}</Button>}
    </div>
  );
}

function ChoiceRound({ step, round, progress, actions, onNextRound }: RoundProps) {
  const question = useMemo(
    () => buildQuestion(step, questionSeed(actions.sessionId, step.id, round)) as ChoiceQuestion,
    [step, round, actions.sessionId],
  );
  const live = progress.round === round && !progress.done;
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [resumedDone] = useState(() => progress.done && progress.round === round);
  const [solved, setSolved] = useState(resumedDone);
  const [solvedAfterReveal, setSolvedAfterReveal] = useState(false);
  const [lastWrong, setLastWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const revealed = live && progress.revealedInRound;
  const practice = step.mode === 'practice';

  // Hint for sound practice: remove one wrong option (deterministic, so it survives reload).
  const hintHidden =
    step.kind === 'soundChoose' && practice && live && progress.hintUsedInRound && question.options.length > 2
      ? question.options.find((o) => o !== question.answer)
      : undefined;

  const prompt = promptAudio(step);
  useEffect(() => {
    if (prompt) playAudio(prompt).catch(() => {});
  }, [prompt, round]);

  const pick = async (option: string) => {
    if (busy || solved) return;
    setBusy(true);
    const correct = option === question.answer;
    const r = await actions.answer(step, option, correct, itemIdOf(step));
    setBusy(false);
    if (!r) return;
    if (correct) {
      setSolved(true);
      setSolvedAfterReveal(r.attempt.afterReveal);
      // After reading, hear the sentence read aloud (confirms the reading; never before answering).
      if (step.kind === 'readSentence') playAudio(getSentence(step.sentenceId).audioId).catch(() => {});
    }
    else {
      setWrongPicks((w) => [...w, option]);
      setLastWrong(true);
    }
  };

  const hint = async () => {
    await actions.useHint(step);
    if (step.kind === 'decodeChoose') {
      const word = getWord(step.wordId);
      await playSequence(word.graphemeIds.map((id) => getGrapheme(id).soundAudioId), 450).catch(() => {});
    }
    if (step.kind === 'readSentence') await playAudio(getSentence(step.sentenceId).audioId).catch(() => {});
  };
  const canHint =
    practice &&
    !solved &&
    (step.kind === 'decodeChoose' || step.kind === 'readSentence' || (step.kind === 'soundChoose' && question.options.length > 2));

  const t = titleFor(step);
  return (
    <StepFrame title={t.title} instruction={t.instruction}>
      {prompt && <PlayButton assetIds={[prompt]} label={he.listenAgain} testId="prompt-audio" />}
      {step.kind === 'decodeChoose' && (
        <span data-testid="decode-word" className="block py-3">
          <En className="rounded-2xl bg-amber-50 px-10 py-3 text-6xl font-bold ring-4 ring-amber-200">{getWord(step.wordId).text}</En>
        </span>
      )}
      {step.kind === 'readSentence' && (
        <span data-testid="read-sentence" className="block py-3">
          <En className="rounded-2xl bg-amber-50 px-8 py-3 text-5xl font-bold leading-relaxed ring-4 ring-amber-200">
            {getSentence(step.sentenceId).text}
          </En>
        </span>
      )}
      {step.kind === 'dialogueQuestion' && (
        <span data-testid="dialogue-question" className="block py-3 text-3xl font-bold">
          {getDialogueQuestion(step.questionId).textHe}
        </span>
      )}
      <div className="flex flex-wrap justify-center gap-4" dir={step.kind === 'soundChoose' ? 'ltr' : undefined}>
        {question.options
          .filter((o) => o !== hintHidden)
          .map((option, i) => {
            const isAnswerShown = (revealed || solved) && option === question.answer;
            const wasWrong = wrongPicks.includes(option);
            if (step.kind === 'chooseReply' || step.kind === 'dialogueQuestion') {
              // A reply (or comprehension answer) is heard, not read: a play button and a separate "this one" button.
              return (
                <div key={option} className={`flex w-full max-w-md items-center gap-3 rounded-2xl bg-white p-3 ring-4 ${isAnswerShown ? 'ring-green-500' : wasWrong ? 'opacity-40 ring-slate-200' : 'ring-slate-200'}`}>
                  <PlayButton assetIds={[getPhrase(option).audioId]} label={`${i + 1}`} size="md" testId={`reply-audio-${option}`} />
                  <En className="flex-1 text-xl font-bold">{getPhrase(option).text}</En>
                  <button
                    type="button"
                    data-option={option}
                    aria-label={`${he.chooseReply.pick} ${i + 1}`}
                    disabled={busy || solved || wasWrong}
                    onClick={() => pick(option)}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-lg font-semibold text-white hover:bg-blue-700 disabled:bg-slate-300"
                  >
                    {he.chooseReply.pick}
                  </button>
                </div>
              );
            }
            return (
              <button
                key={option}
                type="button"
                data-option={option}
                aria-label={step.kind === 'soundChoose' ? undefined : `${i + 1}`}
                disabled={busy || solved || wasWrong}
                onClick={() => pick(option)}
                className={`flex ${step.kind === 'readSentence' || step.kind === 'listenPhrase' ? 'min-h-20 w-full max-w-md px-4 py-3 text-2xl' : 'h-36 w-36'} items-center justify-center rounded-2xl bg-white ring-4 transition hover:ring-blue-400 disabled:cursor-default ${
                  isAnswerShown ? 'ring-green-500' : wasWrong ? 'opacity-40 ring-slate-200' : 'ring-slate-200'
                }`}
              >
                {step.kind === 'soundChoose' ? (
                  <span lang="en" className="text-7xl font-bold">
                    {getGrapheme(option).letter}
                  </span>
                ) : step.kind === 'readSentence' ? (
                  <span>{getSentence(option).hebrewMeaning}</span>
                ) : step.kind === 'listenPhrase' ? (
                  <span>{getPhrase(option).hebrewMeaning}</span>
                ) : (
                  <Illustration imageId={getWord(option).imageId ?? ''} className="h-28 w-28 text-slate-800" />
                )}
              </button>
            );
          })}
      </div>
      {canHint && (
        <Button variant="secondary" onClick={hint}>
          {step.kind === 'decodeChoose' ? he.decodeChoose.hint : step.kind === 'readSentence' ? he.readSentence.hint : he.hint}
        </Button>
      )}
      {solved ? (
        <AfterAnswer step={step} progress={progress} actions={actions} onNextRound={onNextRound} afterReveal={solvedAfterReveal} resumed={resumedDone} />
      ) : revealed ? (
        <Feedback kind="info">{he.feedback.revealed}</Feedback>
      ) : lastWrong ? (
        <Feedback kind="wrong">{practice ? he.feedback.wrong : he.feedback.assessmentWrong}</Feedback>
      ) : null}
    </StepFrame>
  );
}

function SpellRound({ step, round, progress, actions, onNextRound }: RoundProps) {
  if (step.kind !== 'spell' && step.kind !== 'buildSentence') throw new Error('SpellRound needs a spell or buildSentence step');
  const sentence = step.kind === 'buildSentence' ? getSentence(step.sentenceId) : undefined;
  const word = step.kind === 'spell' ? getWord(step.wordId) : undefined;
  const target = sentence
    ? { id: sentence.id, audioId: sentence.audioId, text: sentence.text }
    : { id: word!.id, audioId: word!.audioId, text: word!.text };
  const question = useMemo(
    () => buildQuestion(step, questionSeed(actions.sessionId, step.id, round)) as SpellQuestion,
    [step, round, actions.sessionId],
  );
  const live = progress.round === round && !progress.done;
  const [tiles, setTiles] = useState(() => createTileState(question.tiles, live ? (progress.draftTileIds ?? []) : []));
  const [resumedDone] = useState(() => progress.done && progress.round === round);
  const [solved, setSolved] = useState(resumedDone);
  const [solvedAfterReveal, setSolvedAfterReveal] = useState(false);
  const [lastWrong, setLastWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const revealed = live && progress.revealedInRound;
  const practice = step.mode === 'practice';

  useEffect(() => {
    playAudio(target.audioId).catch(() => {});
  }, [target.audioId, round]);

  const act = (a: TileAction) => {
    if (solved) return;
    const next = tileReducer(tiles, a);
    if (next === tiles) return;
    setTiles(next);
    setLastWrong(false);
    actions.saveDraft(step, next.selected);
  };

  const check = async () => {
    setBusy(true);
    const correct = isSpellingCorrect(tiles, question.answer, question.joiner);
    const r = await actions.answer(step, spelledText(tiles, question.joiner), correct, target.id, correct ? { draftTileIds: undefined } : { draftTileIds: tiles.selected });
    setBusy(false);
    if (!r) return;
    if (correct) {
      setSolved(true);
      setSolvedAfterReveal(r.attempt.afterReveal);
    }
    else setLastWrong(true);
  };

  // Practice hint: highlight the next correct tile.
  const correctPrefix = (() => {
    let n = 0;
    while (n < tiles.selected.length && tiles.selected[n] === question.answerTileIds[n]) n++;
    return n;
  })();
  const hintTile = practice && live && progress.hintUsedInRound && !solved ? question.answerTileIds[correctPrefix] : undefined;

  const t = titleFor(step);
  return (
    <StepFrame title={t.title} instruction={t.instruction}>
      <PlayButton assetIds={[target.audioId]} label={he.listenAgain} testId="prompt-audio" />
      {sentence && <p className="text-2xl" data-testid="sentence-meaning">{sentence.hebrewMeaning}</p>}
      <div dir="ltr" lang="en" className="flex flex-wrap justify-center gap-3" data-testid="spell-slots">
        {question.answerTileIds.map((_, i) => {
          const id = tiles.selected[i];
          const tile = id ? tiles.tiles.find((x) => x.id === id) : undefined;
          return (
            <button
              key={i}
              type="button"
              disabled={!tile || solved}
              onClick={() => tile && act({ type: 'remove', tileId: tile.id })}
              className={`flex h-24 items-center justify-center rounded-2xl border-4 border-dashed border-slate-300 bg-slate-50 font-bold ${
                sentence ? 'min-w-24 px-3 text-4xl' : 'min-w-20 px-1 text-6xl'
              }`}
            >
              {tile?.letter ?? ''}
            </button>
          );
        })}
      </div>
      <div dir="ltr" lang="en" className="flex flex-wrap justify-center gap-3" data-testid="tile-bank">
        {tiles.tiles.map((tile) => {
          const used = tiles.selected.includes(tile.id);
          return (
            <button
              key={tile.id}
              type="button"
              data-tile-id={tile.id}
              disabled={used || solved || tiles.selected.length >= question.answerTileIds.length}
              onClick={() => act({ type: 'select', tileId: tile.id })}
              aria-hidden={used || undefined}
              className={`h-20 rounded-xl font-bold transition ${sentence ? 'min-w-20 px-3 text-3xl' : 'min-w-16 px-1 text-5xl'} ${
                used
                  ? 'border-4 border-dashed border-slate-200 bg-transparent text-transparent'
                  : tile.id === hintTile
                    ? 'bg-amber-100 ring-4 ring-amber-500'
                    : 'bg-white ring-4 ring-slate-200 hover:ring-blue-400'
              }`}
            >
              {tile.letter}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="secondary" onClick={() => act({ type: 'removeLast' })} disabled={solved || tiles.selected.length === 0}>
          {sentence ? he.removeLastWord : he.removeLast}
        </Button>
        <Button onClick={check} disabled={busy || solved || tiles.selected.length !== question.answerTileIds.length}>
          {he.check}
        </Button>
        {practice && !solved && (
          <Button variant="secondary" onClick={() => actions.useHint(step)}>
            {sentence ? he.buildSentence.hint : he.spell.hint}
          </Button>
        )}
      </div>
      {solved ? (
        <AfterAnswer step={step} progress={progress} actions={actions} onNextRound={onNextRound} afterReveal={solvedAfterReveal} resumed={resumedDone} />
      ) : revealed ? (
        <Feedback kind="info">
          {sentence ? he.feedback.revealedSentence : he.feedback.revealedSpell} <En className="font-bold">{target.text}</En>
        </Feedback>
      ) : lastWrong ? (
        <Feedback kind="wrong">{practice ? he.feedback.wrong : he.feedback.assessmentWrong}</Feedback>
      ) : null}
    </StepFrame>
  );
}

function CompleteStep({ actions }: { actions: LessonActions }) {
  const nextUnit = units.find((u) => u.prerequisiteUnitIds.includes(actions.unit.id));
  const [evidence, setEvidence] = useState<Record<string, SkillEvidence> | null>(null);
  useEffect(() => {
    repo
      .listAttempts(actions.learnerId, actions.sessionId)
      .then((a) => setEvidence(summarizeEvidence(a)))
      .catch(() => setEvidence(null));
  }, [actions.learnerId, actions.sessionId]);
  return (
    <StepFrame title={he.complete.title}>
      <div className="text-6xl" aria-hidden="true">🎉</div>
      <h3 className="text-xl font-bold">{he.complete.summaryTitle}</h3>
      <ul className="w-full max-w-md space-y-2 text-start text-lg" data-testid="evidence-summary">
        {SKILLS.filter((s) => (actions.unit.assessment[s]?.length ?? 0) > 0).map((s) => (
          <li key={s} data-skill={s} className="flex justify-between gap-4 rounded-xl bg-slate-50 px-4 py-2">
            <span>{he.complete.skill[s]}</span>
            <span className="font-bold">
              {evidence ? he.complete.result(evidence[s]!.independentCorrect, evidence[s]!.assessedItems) : '…'}
            </span>
          </li>
        ))}
      </ul>
      <p className="max-w-xl text-slate-700">{he.complete.note}</p>
      <p className="max-w-xl text-lg">{he.complete.next}</p>
      {nextUnit && (
        <p className="rounded-xl bg-green-100 px-4 py-2 text-lg font-bold text-green-900" data-testid="next-unit">
          {he.complete.nextUnit(nextUnit.titleHe)}
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={actions.exit}>{he.complete.home}</Button>
        <Button variant="secondary" onClick={actions.restart}>
          {he.complete.again}
        </Button>
      </div>
    </StepFrame>
  );
}
