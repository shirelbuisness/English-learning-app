import { getAudioAsset } from '../content/index.ts';

/**
 * Plays bundled audio by asset ID. Uses fetch + Web Audio so playback works from the
 * service-worker cache offline (no HTTP range requests involved).
 */
let ctx: AudioContext | null = null;
let current: AudioBufferSourceNode | null = null;
const buffers = new Map<string, Promise<AudioBuffer>>();

function context(): AudioContext {
  ctx ??= new AudioContext();
  return ctx;
}

function load(path: string): Promise<AudioBuffer> {
  let p = buffers.get(path);
  if (!p) {
    p = fetch(path)
      .then((r) => {
        if (!r.ok) throw new Error(`Audio ${path}: HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then((data) => context().decodeAudioData(data));
    p.catch(() => buffers.delete(path));
    buffers.set(path, p);
  }
  return p;
}

export function stopAudio(): void {
  if (current) {
    current.onended = null;
    try {
      current.stop();
    } catch {
      /* already stopped */
    }
    current = null;
  }
}

export async function playAudio(assetId: string): Promise<void> {
  const asset = getAudioAsset(assetId);
  const c = context();
  if (c.state === 'suspended') await c.resume();
  const buffer = await load(asset.path);
  stopAudio();
  await new Promise<void>((resolve) => {
    const src = c.createBufferSource();
    src.buffer = buffer;
    src.connect(c.destination);
    src.onended = () => resolve();
    current = src;
    src.start();
    // Observable marker for automated browser tests (offline playback check).
    document.documentElement.dataset.lastAudio = assetId;
  });
}

export async function playSequence(assetIds: string[], gapMs = 250, onEach?: (index: number) => void): Promise<void> {
  for (let i = 0; i < assetIds.length; i++) {
    onEach?.(i);
    await playAudio(assetIds[i]!);
    if (i < assetIds.length - 1) await new Promise((r) => setTimeout(r, gapMs));
  }
}
