import { soft } from '../palette/soft.ts';
import type { Category, CueName, FollowSound, Palette, PaletteCue } from '../palette/types.ts';
import { toAudioTime } from '../scheduler/clock-map.ts';
import { type Cue, renderCue } from '../sources/cue.ts';
import type { Material, MaterialName } from '../sources/materials.ts';
import { seededRandom } from '../sources/random.ts';
import { depthFromScale } from '../spatial/depth.ts';
import { panFromRect } from '../spatial/stereo.ts';
import { createBufferCache } from './buffer-cache.ts';
import { isLiveContext } from './live-context.ts';
import { paletteMaterials } from './palette-materials.ts';
import { preferAmbientSession } from './session.ts';
import type { SoundEvent, SoundListener } from './sound-event.ts';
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
  travel?: Travel;
  variant?: number;
  signal?: AbortSignal;
}

export type Travel = 'left' | 'right' | 'up' | 'down';

const travelSpan = 0.5;
const travelLimit = 0.8;
const closedCutoffHz = 900;
const openCutoffHz = 5000;

export interface FollowOptions {
  atMs: number;
  durationSeconds: number;
  levels: readonly number[];
  signal?: AbortSignal;
}

export interface Voice {
  readonly cue: string;
  readonly variant: number;
  readonly startAudioTime: number;
  release(fadeMs?: number): void;
}

export interface AudioEngine {
  play(cue: CueName, options?: PlayOptions): Promise<Voice | null>;
  playCue(id: string, strikes: Cue, options?: PlayOptions): Promise<Voice | null>;
  follow(sound: keyof Palette['follow'], options: FollowOptions): Promise<boolean>;
  followLive(sound: keyof Palette['follow'], options?: { element?: Element }): LiveFollow;
  configure(options: Omit<AudioOptions, 'context'>): void;
  categoryOf(cue: CueName): Category;
  unlockOnFirstGesture(target?: EventTarget): () => void;
  onSound(listener: SoundListener): () => void;
  readonly activeVoices: number;
  readonly context: BaseAudioContext | null;
  dispose(): Promise<void>;
}

export interface LiveFollow {
  set(level: number): void;
  stop(): void;
}

interface TravelNodes {
  panner: StereoPannerNode;
  lowpass: BiquadFilterNode;
  centre: number;
  cutoffHz: number;
}

const clampPan = (value: number) => Math.min(travelLimit, Math.max(-travelLimit, value));

function applyTravel(travel: Travel | undefined, nodes: TravelNodes, start: number, end: number) {
  if (!travel) return;
  if (travel === 'left' || travel === 'right') {
    const direction = travel === 'right' ? 1 : -1;
    nodes.panner.pan.setValueAtTime(clampPan(nodes.centre - direction * travelSpan), start);
    nodes.panner.pan.linearRampToValueAtTime(clampPan(nodes.centre + direction * travelSpan), end);
    return;
  }
  const open = Math.min(nodes.cutoffHz, openCutoffHz);
  const closed = Math.min(open, closedCutoffHz);
  const [from, to] = travel === 'up' ? [closed, open] : [open, closed];
  nodes.lowpass.frequency.setValueAtTime(from, start);
  nodes.lowpass.frequency.exponentialRampToValueAtTime(to, end);
}

const silentFollow: LiveFollow = { set() {}, stop() {} };
const liveSmoothingSeconds = 0.03;

interface Sound {
  name: string;
  strikes: Cue;
  cacheKey: string;
  entry: Omit<PaletteCue, 'strikes'>;
}

const customEntry: Omit<PaletteCue, 'strikes'> = {
  category: 'feedback',
  cooldownMs: 0,
  maxVoices: 2,
};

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
const cancelFadeMs = 20;
const requestMemoryMs = 2000;
const noiseSeconds = 1;

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

function placementOf(element: Element | undefined): {
  pan: number;
  gain: number;
  cutoffHz: number;
} {
  if (!element || typeof window === 'undefined') return { pan: 0, ...depthFromScale(1) };
  const pan = panFromRect(element.getBoundingClientRect(), window.innerWidth);
  const scale = Number.parseFloat(getComputedStyle(element).scale);
  return { pan, ...depthFromScale(Number.isNaN(scale) ? 1 : scale) };
}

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
  const variants = new Map<string, number>();
  const requests = new Map<string, number[]>();
  let stopVisibility = () => {};
  const listeners = new Set<SoundListener>();

  const emit = (event: SoundEvent) => {
    for (const listener of listeners) {
      try {
        listener(event);
      } catch (error) {
        queueMicrotask(() => {
          throw error;
        });
      }
    }
  };

  interface VoiceHandle extends Voice {
    readonly endAudioTime: number;
    stop(fadeMs: number): void;
  }

  const palette = () => settings.palette ?? soft;
  const volume = () => (settings.muted ? 0 : (settings.volume ?? 1));

  const ensureGraph = (): Graph | null => {
    if (graph) return graph;
    if (!options.context && typeof AudioContext === 'undefined') return null;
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

  const bufferFor = (context: BaseAudioContext, sound: Sound, variant: number): AudioBuffer => {
    const key = `${sound.cacheKey}/${variant}`;
    const cached = cache.get(key);
    if (cached) return cached;
    const samples = renderCue(sound.strikes, {
      id: sound.name,
      variant,
      sampleRate: context.sampleRate,
      materials: paletteMaterials(palette(), settings.materials),
    });
    const buffer = context.createBuffer(1, Math.max(1, samples.length), context.sampleRate);
    buffer.copyToChannel(samples, 0);
    cache.set(key, buffer);
    return buffer;
  };

  const duckFor = (times: readonly number[], whenMs: number) => {
    const earlier = times.filter((time) => time < whenMs);
    if (earlier.length === 0) return 1;
    const gapMs = whenMs - Math.max(...earlier);
    return duckFloor + (1 - duckFloor) * smoothstep(duckFromMs, duckToMs, gapMs);
  };

  const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();
  const noiseFor = (context: BaseAudioContext): AudioBuffer => {
    const cached = noiseBuffers.get(context);
    if (cached) return cached;
    const length = Math.round(noiseSeconds * context.sampleRate);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const random = seededRandom(1);
    const samples = new Float32Array(length);
    for (let index = 0; index < length; index++) samples[index] = random();
    buffer.copyToChannel(samples, 0);
    noiseBuffers.set(context, buffer);
    return buffer;
  };

  const audioTimeFor = (context: BaseAudioContext, atMs: number) =>
    Math.max(
      context.currentTime,
      toAudioTime(context, atMs, settings.latencyOffsetMs ?? 0) - limiterLookaheadSeconds,
    );

  const startFollow = (
    context: BaseAudioContext,
    master: GainNode,
    name: keyof Palette['follow'],
    spec: FollowSound,
    options: FollowOptions,
    gainScale: number,
  ) => {
    const start = audioTimeFor(context, options.atMs);
    const levels = options.levels.length >= 2 ? options.levels : [0, 0];
    const [low, high] = spec.bandHz;
    const source = context.createBufferSource();
    source.buffer = noiseFor(context);
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = spec.q;
    filter.frequency.setValueCurveAtTime(
      Float32Array.from(levels, (level) => low + (high - low) * level),
      start,
      options.durationSeconds,
    );
    const shape = context.createGain();
    shape.gain.setValueCurveAtTime(
      Float32Array.from(levels, (level) => spec.gain * gainScale * level),
      start,
      options.durationSeconds,
    );
    const fade = context.createGain();
    source.connect(filter);
    filter.connect(shape);
    shape.connect(fade);
    fade.connect(master);
    source.start(start);
    source.stop(start + options.durationSeconds);
    options.signal?.addEventListener(
      'abort',
      () => {
        const now = context.currentTime;
        if (listeners.size > 0) {
          emit({ kind: 'level', sound: name, time: performance.now(), level: 0 });
        }
        if (now < start) {
          source.stop(start);
          return;
        }
        fade.gain.setTargetAtTime(0, now, cancelFadeMs / 1000 / 3);
        source.stop(now + cancelFadeMs / 1000);
      },
      { once: true },
    );
  };

  const start = async (sound: Sound, playOptions: PlayOptions): Promise<Voice | null> => {
    const { signal } = playOptions;
    if (signal?.aborted) return null;
    const { entry } = sound;
    const cue = sound.name;
    const categoryGain = settings.categories?.[entry.category] ?? 1;
    if (volume() <= 0 || categoryGain <= 0) return null;
    const whenMs = playOptions.atMs ?? performance.now();
    const times = requests.get(cue) ?? [];
    requests.set(cue, times);
    for (let index = times.length - 1; index >= 0; index--) {
      if ((times[index] ?? 0) <= whenMs - requestMemoryMs) times.splice(index, 1);
    }
    if (times.some((time) => Math.abs(whenMs - time) < entry.cooldownMs)) return null;
    const ready = ensureGraph();
    if (!ready) return null;
    const { context, master } = ready;
    const requestedAudioTime =
      playOptions.atAudioTime ??
      (playOptions.atMs === undefined ? 0 : audioTimeFor(context, playOptions.atMs));
    const duck = duckFor(times, whenMs);
    times.push(whenMs);
    let voice: VoiceHandle | null = null;
    signal?.addEventListener(
      'abort',
      () => {
        const index = times.indexOf(whenMs);
        if (index >= 0) times.splice(index, 1);
        voice?.stop(cancelFadeMs);
      },
      { once: true },
    );
    if (!(await waitForRunning(context)) || signal?.aborted) return null;

    const rotation = variants.get(cue) ?? 0;
    const variant = Math.abs(Math.trunc(playOptions.variant ?? rotation)) % variantCount;
    if (playOptions.variant === undefined) variants.set(cue, rotation + 1);
    const source = context.createBufferSource();
    source.buffer = bufferFor(context, sound, variant);
    source.playbackRate.value = playOptions.pitch ?? 1;
    const placement = placementOf(playOptions.element);
    const gain = context.createGain();
    gain.gain.value = categoryGain * duck * placement.gain * 10 ** ((playOptions.gainDb ?? 0) / 20);
    const lowpass = context.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.Q.value = 0;
    const cutoffHz = Math.min(placement.cutoffHz, context.sampleRate / 2);
    lowpass.frequency.value = cutoffHz;
    const panner = context.createStereoPanner();
    const centre = playOptions.pan ?? placement.pan;
    panner.pan.value = centre;
    source.connect(gain);
    gain.connect(lowpass);
    lowpass.connect(panner);
    panner.connect(master);
    const startAudioTime = Math.max(context.currentTime, requestedAudioTime);
    const endAudioTime = startAudioTime + source.buffer.duration / source.playbackRate.value;
    applyTravel(
      playOptions.travel,
      { panner, lowpass, centre, cutoffHz },
      startAudioTime,
      endAudioTime,
    );

    const handle: VoiceHandle = {
      cue,
      variant,
      startAudioTime,
      endAudioTime,
      stop(fadeMs) {
        voices.remove(handle);
        if (context.currentTime < startAudioTime) {
          source.stop(startAudioTime);
          return;
        }
        const at = context.currentTime;
        gain.gain.setTargetAtTime(0, at, fadeMs / 1000 / 3);
        source.stop(at + fadeMs / 1000);
      },
      release(fadeMs = stealFadeMs) {
        handle.stop(fadeMs);
      },
    };
    voice = handle;
    source.addEventListener('ended', () => voices.remove(handle));

    const soundingAtStart = (other: VoiceHandle) =>
      other.startAudioTime <= startAudioTime && other.endAudioTime > startAudioTime;
    const sameCue = [...voices.items()].filter(
      (other) => other.cue === cue && soundingAtStart(other),
    );
    const oldestSame = sameCue[0];
    if (sameCue.length >= entry.maxVoices && oldestSame) oldestSame.stop(stealFadeMs);
    voices.add(handle, soundingAtStart)?.stop(stealFadeMs);
    source.start(startAudioTime);
    if (listeners.size > 0) {
      const level = gain.gain.value;
      emit({
        kind: 'cue',
        cue,
        ...(playOptions.element ? { element: playOptions.element } : {}),
        startTime: performance.now() + (startAudioTime - context.currentTime) * 1000,
        duration: endAudioTime - startAudioTime,
        samples: source.buffer.getChannelData(0).map((sample) => sample * level),
        sampleRate: context.sampleRate * source.playbackRate.value,
      });
    }
    return handle;
  };

  return {
    async follow(name, followOptions) {
      const spec = palette().follow[name];
      const gainScale = settings.categories?.motion ?? 1;
      if (volume() <= 0 || gainScale <= 0 || followOptions.durationSeconds <= 0) return false;
      if (followOptions.signal?.aborted) return false;
      const ready = ensureGraph();
      if (!ready) return false;
      const { context, master } = ready;
      if (!(await waitForRunning(context)) || followOptions.signal?.aborted) return false;
      startFollow(context, master, name, spec, followOptions, gainScale);
      if (listeners.size > 0) {
        emit({
          kind: 'follow',
          sound: name,
          startTime: followOptions.atMs,
          duration: followOptions.durationSeconds,
          levels: [...followOptions.levels],
        });
      }
      return true;
    },
    followLive(name, liveOptions = {}) {
      const spec = palette().follow[name];
      const gainScale = settings.categories?.motion ?? 1;
      if (volume() <= 0 || gainScale <= 0) return silentFollow;
      const ready = ensureGraph();
      if (!ready) return silentFollow;
      const { context, master } = ready;
      const [low, high] = spec.bandHz;
      const source = context.createBufferSource();
      source.buffer = noiseFor(context);
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = spec.q;
      filter.frequency.value = low;
      const shape = context.createGain();
      shape.gain.value = 0;
      const panner = context.createStereoPanner();
      panner.pan.value = placementOf(liveOptions.element).pan;
      source.connect(filter);
      filter.connect(shape);
      shape.connect(panner);
      panner.connect(master);
      source.start();
      let stopped = false;
      const report = (level: number) => {
        if (listeners.size === 0) return;
        emit({
          kind: 'level',
          sound: name,
          ...(liveOptions.element ? { element: liveOptions.element } : {}),
          time: performance.now(),
          level,
        });
      };
      return {
        set(level) {
          if (stopped) return;
          const amount = Math.min(1, Math.max(0, level));
          report(amount);
          const now = context.currentTime;
          filter.frequency.setTargetAtTime(low + (high - low) * amount, now, liveSmoothingSeconds);
          shape.gain.setTargetAtTime(spec.gain * gainScale * amount, now, liveSmoothingSeconds);
        },
        stop() {
          if (stopped) return;
          stopped = true;
          report(0);
          const now = context.currentTime;
          const end = now + cancelFadeMs / 1000;
          shape.gain.cancelScheduledValues(now);
          shape.gain.setValueAtTime(shape.gain.value, now);
          shape.gain.linearRampToValueAtTime(0, end);
          source.stop(end);
        },
      };
    },
    async play(cue, playOptions = {}) {
      const entry = palette().cues[cue];
      return start(
        { name: cue, strikes: entry.strikes, cacheKey: `${palette().name}/${cue}`, entry },
        playOptions,
      );
    },
    playCue(id, strikes, playOptions = {}) {
      return start(
        {
          name: id,
          strikes,
          cacheKey: `custom/${id}/${JSON.stringify(strikes)}`,
          entry: customEntry,
        },
        playOptions,
      );
    },
    categoryOf(cue) {
      return palette().cues[cue].category;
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
        const context = ensureGraph()?.context;
        if (context && isLiveContext(context)) void context.resume();
      });
    },
    onSound(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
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
