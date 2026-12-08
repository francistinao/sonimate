import { soft } from '../palette/soft.ts';
import type { Category, CueName, Palette } from '../palette/types.ts';
import { toAudioTime } from '../scheduler/clock-map.ts';
import { renderCue } from '../sources/cue.ts';
import type { Material, MaterialName } from '../sources/materials.ts';
import { createBufferCache } from './buffer-cache.ts';
import { isLiveContext } from './live-context.ts';
import { preferAmbientSession } from './session.ts';
import { onFirstGesture } from './unlock.ts';
import { createVoicePool } from './voice-pool.ts';

export interface AudioOptions {
  context?: () => BaseAudioContext;
  palette?: Palette;
  materials?: Readonly<Record<MaterialName, Material>>;
  volume?: number;
  muted?: boolean;
  categories?: Partial<Record<Category, number>>;
  latencyOffsetMs?: number;
  maxVoices?: number;
}

export interface PlayOptions {
  element?: Element;
  gainDb?: number;
  pitch?: number;
  atAudioTime?: number;
  atMs?: number;
  pan?: number;
}

export interface Voice {
  readonly cue: CueName;
  readonly variant: number;
  readonly startAudioTime: number;
  release(fadeMs?: number): void;
}

export interface AudioEngine {
  play(cue: CueName, options?: PlayOptions): Promise<Voice | null>;
  configure(options: Omit<AudioOptions, 'context'>): void;
  unlockOnFirstGesture(target?: EventTarget): () => void;
  readonly activeVoices: number;
  readonly context: BaseAudioContext | null;
  dispose(): Promise<void>;
}

interface Graph {
  context: BaseAudioContext;
  master: GainNode;
}

const variantCount = 4;
const startDeadlineMs = 250;
const stealFadeMs = 20;
const duckFloor = 0.42;
const duckFromMs = 75;
const duckToMs = 550;
const limiterLookaheadSeconds = 0.006;

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

function waitForRunning(context: BaseAudioContext): Promise<boolean> {
  if (!isLiveContext(context) || context.state === 'running') return Promise.resolve(true);
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      context.removeEventListener('statechange', check);
      resolve(false);
    }, startDeadlineMs);
    const check = () => {
      if (context.state !== 'running') return;
      clearTimeout(timer);
      context.removeEventListener('statechange', check);
      resolve(true);
    };
    context.addEventListener('statechange', check);
  });
}

export function createAudio(options: AudioOptions = {}): AudioEngine {
  let settings: Omit<AudioOptions, 'context'> = { ...options };
  let graph: Graph | null = null;
  const cache = createBufferCache<AudioBuffer>(64);
  const voices = createVoicePool<VoiceHandle>(options.maxVoices ?? 16);
  const variants = new Map<CueName, number>();
  const lastPlayedMs = new Map<CueName, number>();
  let stopVisibility = () => {};

  interface VoiceHandle extends Voice {
    stop(fadeMs: number): void;
  }

  const palette = () => settings.palette ?? soft;
  const volume = () => (settings.muted ? 0 : (settings.volume ?? 1));

  const ensureGraph = (): Graph => {
    if (graph) return graph;
    const context = options.context
      ? options.context()
      : new AudioContext({ latencyHint: 'interactive' });
    const master = context.createGain();
    master.gain.value = volume();
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.knee.value = 8;
    limiter.ratio.value = 4;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.16;
    master.connect(limiter);
    limiter.connect(context.destination);
    preferAmbientSession();
    if (isLiveContext(context) && typeof document !== 'undefined') {
      const onVisibility = () => {
        if (document.visibilityState === 'hidden') void context.suspend();
        else void context.resume();
      };
      document.addEventListener('visibilitychange', onVisibility);
      stopVisibility = () => document.removeEventListener('visibilitychange', onVisibility);
    }
    graph = { context, master };
    return graph;
  };

  const bufferFor = (context: BaseAudioContext, cue: CueName, variant: number): AudioBuffer => {
    const key = `${palette().name}/${cue}/${variant}`;
    const cached = cache.get(key);
    if (cached) return cached;
    const samples = renderCue(palette().cues[cue].strikes, {
      id: cue,
      variant,
      sampleRate: context.sampleRate,
      ...(settings.materials ? { materials: settings.materials } : {}),
    });
    const buffer = context.createBuffer(1, Math.max(1, samples.length), context.sampleRate);
    buffer.copyToChannel(samples, 0);
    cache.set(key, buffer);
    return buffer;
  };

  const duckFor = (cue: CueName, nowMs: number) => {
    const last = lastPlayedMs.get(cue);
    if (last === undefined) return 1;
    return duckFloor + (1 - duckFloor) * smoothstep(duckFromMs, duckToMs, nowMs - last);
  };

  return {
    async play(cue, playOptions = {}) {
      const entry = palette().cues[cue];
      const categoryGain = settings.categories?.[entry.category] ?? 1;
      if (volume() <= 0 || categoryGain <= 0) return null;
      const whenMs = playOptions.atMs ?? performance.now();
      const last = lastPlayedMs.get(cue);
      if (last !== undefined && Math.abs(whenMs - last) < entry.cooldownMs) return null;
      const { context, master } = ensureGraph();
      const requestedAudioTime =
        playOptions.atAudioTime ??
        (playOptions.atMs === undefined
          ? 0
          : toAudioTime(context, playOptions.atMs, settings.latencyOffsetMs ?? 0) -
            limiterLookaheadSeconds);
      const duck = duckFor(cue, whenMs);
      lastPlayedMs.set(cue, whenMs);
      if (!(await waitForRunning(context))) return null;

      const variant = (variants.get(cue) ?? 0) % variantCount;
      variants.set(cue, variant + 1);
      const source = context.createBufferSource();
      source.buffer = bufferFor(context, cue, variant);
      source.playbackRate.value = playOptions.pitch ?? 1;
      const gain = context.createGain();
      gain.gain.value = categoryGain * duck * 10 ** ((playOptions.gainDb ?? 0) / 20);
      const panner = context.createStereoPanner();
      panner.pan.value = playOptions.pan ?? 0;
      source.connect(gain);
      gain.connect(panner);
      panner.connect(master);
      const startAudioTime = Math.max(context.currentTime, requestedAudioTime);

      const voice: VoiceHandle = {
        cue,
        variant,
        startAudioTime,
        stop(fadeMs) {
          voices.remove(voice);
          if (context.currentTime < startAudioTime) {
            source.stop(startAudioTime);
            return;
          }
          const at = context.currentTime;
          gain.gain.setTargetAtTime(0, at, fadeMs / 1000 / 3);
          source.stop(at + fadeMs / 1000);
        },
        release(fadeMs = stealFadeMs) {
          voice.stop(fadeMs);
        },
      };
      source.addEventListener('ended', () => voices.remove(voice));

      const sameCue = [...voices.items()].filter((other) => other.cue === cue);
      const oldestSame = sameCue[0];
      if (sameCue.length >= entry.maxVoices && oldestSame) oldestSame.stop(stealFadeMs);
      voices.add(voice)?.stop(stealFadeMs);
      source.start(startAudioTime);
      return voice;
    },
    configure(next) {
      if (next.palette || next.materials) cache.clear();
      settings = { ...settings, ...next };
      if (graph) graph.master.gain.value = volume();
    },
    unlockOnFirstGesture(target) {
      const eventTarget = target ?? (typeof document === 'undefined' ? null : document);
      if (!eventTarget) return () => {};
      return onFirstGesture(eventTarget, () => {
        const { context } = ensureGraph();
        if (isLiveContext(context)) void context.resume();
      });
    },
    get activeVoices() {
      return voices.size;
    },
    get context() {
      return graph?.context ?? null;
    },
    async dispose() {
      stopVisibility();
      for (const voice of [...voices.items()]) voice.stop(0);
      const context = graph?.context;
      graph = null;
      cache.clear();
      if (context && isLiveContext(context) && context.state !== 'closed') await context.close();
    },
  };
}
