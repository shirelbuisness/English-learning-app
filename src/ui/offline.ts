/**
 * Offline support: registers the build-generated service worker and reports readiness based on the
 * actual presence of every precached file, not merely on registration.
 */
export type OfflineState = 'dev' | 'unsupported' | 'installing' | 'incomplete' | 'ready' | 'error';

export interface OfflineStatus {
  state: OfflineState;
  cached?: number;
  total?: number;
}

const CACHE_PREFIX = 'ela-precache-';
let registration: ServiceWorkerRegistration | undefined;
let reloadOnControllerChange = false;

export function registerServiceWorker(onUpdateReady: () => void): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloadOnControllerChange) window.location.reload();
  });
  navigator.serviceWorker
    .register('/sw.js')
    .then((reg) => {
      registration = reg;
      if (reg.waiting && navigator.serviceWorker.controller) onUpdateReady();
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        worker?.addEventListener('statechange', () => {
          // A waiting worker while a controller exists = an update, applied only on request.
          if (worker.state === 'installed' && navigator.serviceWorker.controller) onUpdateReady();
        });
      });
    })
    .catch(() => {
      /* readiness check reports the problem */
    });
}

/** Activates a waiting update. Call only when no lesson is in progress. */
export function applyUpdate(): void {
  const waiting = registration?.waiting;
  if (!waiting) return;
  reloadOnControllerChange = true;
  waiting.postMessage({ type: 'SKIP_WAITING' });
}

export async function checkOfflineReadiness(): Promise<OfflineStatus> {
  if (!import.meta.env.PROD) return { state: 'dev' };
  if (!('serviceWorker' in navigator) || !('caches' in window)) return { state: 'unsupported' };
  if (!navigator.serviceWorker.controller) return { state: 'installing' };
  try {
    const res = await fetch('/precache-manifest.json');
    const manifest = (await res.json()) as { version: string; urls: string[] };
    const cacheName = CACHE_PREFIX + manifest.version;
    if (!(await caches.has(cacheName))) return { state: 'installing', cached: 0, total: manifest.urls.length };
    const cache = await caches.open(cacheName);
    let cached = 0;
    for (const url of manifest.urls) if (await cache.match(url)) cached++;
    const total = manifest.urls.length;
    return { state: cached === total ? 'ready' : 'incomplete', cached, total };
  } catch {
    return { state: 'error' };
  }
}
