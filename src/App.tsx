import { useEffect, useState } from 'react';
import { audioAssets, mandatoryAudioIds, units, type Unit } from './content/index.ts';
import { isReleaseEligible, statusCounts } from './content/audioPolicy.ts';
import type { LearnerRecord } from './storage/db.ts';
import { Button } from './ui/components.tsx';
import { LearnerHome } from './ui/LearnerHome.tsx';
import { LearnerSelect } from './ui/LearnerSelect.tsx';
import { LessonScreen } from './ui/LessonScreen.tsx';
import { applyUpdate, checkOfflineReadiness, registerServiceWorker, type OfflineStatus } from './ui/offline.ts';
import { he } from './ui/strings.he.ts';

const mandatory = units.flatMap(mandatoryAudioIds);
const required = audioAssets.filter((a) => mandatory.includes(a.id));
const approvedAudio = required.filter(isReleaseEligible).length;
const audioCounts = statusCounts(required);

function offlineText(s: OfflineStatus): string {
  switch (s.state) {
    case 'dev':
      return he.offline.dev;
    case 'unsupported':
      return he.offline.unsupported;
    case 'installing':
      return he.offline.installing;
    case 'incomplete':
      return he.offline.incomplete(s.cached ?? 0, s.total ?? 0);
    case 'ready':
      return he.offline.ready;
    case 'error':
      return he.offline.error;
  }
}

export function App() {
  const [learner, setLearner] = useState<LearnerRecord | null>(null);
  const [unit, setUnit] = useState<Unit | null>(null);
  const [offline, setOffline] = useState<OfflineStatus>({ state: 'installing' });
  const [updateReady, setUpdateReady] = useState(false);

  useEffect(() => {
    registerServiceWorker(() => setUpdateReady(true));
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      const status = await checkOfflineReadiness();
      setOffline(status);
      if (status.state !== 'ready' && status.state !== 'dev' && status.state !== 'unsupported') {
        timer = setTimeout(poll, 2000);
      }
    };
    void poll();
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 p-4 font-sans text-slate-900 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{he.appTitle}</h1>
        <span
          data-testid="offline-status"
          data-offline-state={offline.state}
          className={`rounded-full px-4 py-1 text-sm ${offline.state === 'ready' ? 'bg-green-100 text-green-900' : 'bg-slate-200 text-slate-700'}`}
        >
          {offlineText(offline)}
        </span>
      </header>

      {learner && unit ? (
        <LessonScreen learner={learner} unit={unit} onExit={() => setUnit(null)} />
      ) : learner ? (
        <LearnerHome learner={learner} onOpen={setUnit} onBack={() => setLearner(null)} />
      ) : (
        <>
          {updateReady && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-sky-100 p-3">
              <span>{he.update}</span>
              <Button onClick={applyUpdate}>{he.updateNow}</Button>
            </div>
          )}
          <LearnerSelect onSelect={setLearner} />
          {approvedAudio < mandatory.length && (
            <p className="rounded-xl bg-yellow-100 p-3 text-sm text-yellow-900" data-testid="audio-notice">
              {he.audioNotice(approvedAudio, mandatory.length, audioCounts.placeholder)}
            </p>
          )}
        </>
      )}
    </div>
  );
}
