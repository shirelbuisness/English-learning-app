import { useEffect, useRef, useState, type ReactNode } from 'react';
import { playAudio, playSequence } from './audio.ts';
import { he } from './strings.he.ts';

export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled,
  className = '',
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const styles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-300',
    secondary: 'bg-white text-blue-700 ring-2 ring-blue-200 hover:bg-blue-50 disabled:text-slate-400',
    ghost: 'text-slate-600 underline-offset-4 hover:underline',
  }[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`rounded-xl px-5 py-3 text-lg font-semibold transition disabled:cursor-not-allowed ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

/** Plays one clip or a sequence. Reports audio errors in Hebrew. */
export function PlayButton({
  assetIds,
  label = he.listen,
  onPlayed,
  onEach,
  size = 'lg',
  testId,
}: {
  assetIds: string[];
  label?: string;
  onPlayed?: () => void;
  onEach?: (index: number) => void;
  size?: 'lg' | 'md';
  testId?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const play = async () => {
    setError(false);
    setPlaying(true);
    try {
      if (assetIds.length === 1) await playAudio(assetIds[0]!);
      else await playSequence(assetIds, 300, onEach);
    } catch {
      setError(true);
    } finally {
      setPlaying(false);
      // Counts as "heard" even if audio failed, so a broken file never traps the learner.
      onPlayed?.();
      onEach?.(-1);
    }
  };
  const sizing = size === 'lg' ? 'h-16 px-6 text-xl' : 'h-12 px-4 text-lg';
  return (
    <span className="inline-flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={play}
        data-testid={testId}
        className={`inline-flex items-center gap-3 rounded-full bg-amber-400 font-bold text-slate-900 shadow hover:bg-amber-300 ${sizing} ${playing ? 'animate-pulse' : ''}`}
      >
        <span aria-hidden="true">🔊</span>
        {label}
      </button>
      {error && <span className="text-sm text-red-700">{he.audioError}</span>}
    </span>
  );
}

export function Feedback({ kind, children }: { kind: 'correct' | 'wrong' | 'info'; children: ReactNode }) {
  const styles = {
    correct: 'bg-green-100 text-green-900 ring-green-300',
    wrong: 'bg-orange-100 text-orange-900 ring-orange-300',
    info: 'bg-sky-100 text-sky-900 ring-sky-300',
  }[kind];
  return (
    <p role="status" className={`rounded-xl px-4 py-3 text-lg ring-2 ${styles}`}>
      {children}
    </p>
  );
}

export function StepFrame({ title, instruction, children }: { title: string; instruction?: string; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Each new step announces itself to screen readers and starts keyboard focus at the top.
  useEffect(() => {
    heading.current?.focus();
  }, []);
  return (
    <section className="flex flex-col items-center gap-6 text-center">
      <div>
        <h2 ref={heading} tabIndex={-1} className="text-3xl font-bold outline-none">
          {title}
        </h2>
        {instruction && <p className="mt-2 text-xl text-slate-700">{instruction}</p>}
      </div>
      {children}
    </section>
  );
}
