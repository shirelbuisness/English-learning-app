import { useEffect, useState } from 'react';
import { units, type Unit } from '../content/index.ts';
import { isUnitUnlocked } from '../domain/progression.ts';
import type { LearnerRecord, SessionRecord } from '../storage/db.ts';
import { Button } from './components.tsx';
import { En } from './En.tsx';
import { repo } from './store.ts';
import { he } from './strings.he.ts';

/** Unit list for one learner. Later units open only after the previous unit is completed. */
export function LearnerHome({
  learner,
  onOpen,
  onBack,
}: {
  learner: LearnerRecord;
  onOpen: (unit: Unit) => void;
  onBack: () => void;
}) {
  const [state, setState] = useState<{ completed: Set<string>; latest: Map<string, SessionRecord | undefined> } | null>(null);

  useEffect(() => {
    (async () => {
      const completed = await repo.completedLessonIds(learner.id);
      const latest = new Map(await Promise.all(units.map(async (u) => [u.id, await repo.latestSession(learner.id, u.id)] as const)));
      setState({ completed, latest });
    })().catch(() => setState({ completed: new Set(), latest: new Map() }));
  }, [learner.id]);

  return (
    <section className="flex flex-col items-center gap-6">
      <div className="flex w-full items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-2xl font-bold">
          <span aria-hidden="true">{learner.avatar}</span>
          <bdi>{learner.displayName}</bdi>
        </span>
        <Button variant="secondary" onClick={onBack}>
          {he.units.back}
        </Button>
      </div>
      <h2 className="text-3xl font-bold">{he.units.title}</h2>
      <ul className="grid w-full gap-4 sm:grid-cols-2">
        {units.map((unit) => {
          const unlocked = state ? isUnitUnlocked(unit, state.completed) : false;
          const session = state?.latest.get(unit.id);
          const status = !session ? he.notStarted : session.status === 'completed' ? he.completed : he.inProgressShort;
          const action = !session ? he.start : session.status === 'completed' ? he.review : he.resume;
          return (
            <li
              key={unit.id}
              data-testid={`unit-${unit.id}`}
              data-unlocked={unlocked}
              className={`flex flex-col items-center gap-3 rounded-2xl p-5 shadow ${unlocked ? 'bg-white' : 'bg-slate-100 opacity-70'}`}
            >
              <span className="text-2xl font-bold">{unit.titleHe}</span>
              {unit.graphemes.length > 0 ? (
                <En className="text-3xl font-bold tracking-widest">{unit.graphemes.map((g) => g.letter).join(' ')}</En>
              ) : (
                <span className="text-3xl" aria-hidden="true">💬</span>
              )}
              {unlocked ? (
                <>
                  <span className="text-slate-600" data-testid="unit-status">{status}</span>
                  <Button onClick={() => onOpen(unit)} ariaLabel={`${action}: ${unit.titleHe}`}>
                    {action}
                  </Button>
                </>
              ) : (
                <span className="text-center text-slate-600">
                  <span aria-hidden="true">🔒 </span>
                  {he.units.locked}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
