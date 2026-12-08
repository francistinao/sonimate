import { attachSound } from './bindings/attach-sound.ts';
import {
  type AudioEngine,
  type AudioOptions,
  createAudio,
  type LiveFollow,
  type PlayOptions,
  type Voice,
} from './engine/create-audio.ts';
import type { SoundListener } from './engine/sound-event.ts';
import { soft } from './palette/soft.ts';
import type { Category, CueName } from './palette/types.ts';
import type { Cue } from './sources/cue.ts';

interface SharedAudio {
  engine: AudioEngine;
  detach: () => void;
}

const sharedKey = Symbol.for('sonimate.audio');
const waiting = new Set<(engine: AudioEngine) => void>();

const isSharedAudio = (value: unknown): value is SharedAudio =>
  typeof value === 'object' && value !== null && 'engine' in value && 'detach' in value;

function shared(): SharedAudio | undefined {
  const value: unknown = Reflect.get(globalThis, sharedKey);
  return isSharedAudio(value) ? value : undefined;
}

export function configureAudio(options: Omit<AudioOptions, 'context'> = {}): AudioEngine {
  const existing = shared();
  if (existing) {
    existing.engine.configure(options);
    return existing.engine;
  }
  const engine = createAudio(options);
  Reflect.set(globalThis, sharedKey, { engine, detach: attachSound(engine) });
  for (const attach of waiting) attach(engine);
  waiting.clear();
  engine.unlockOnFirstGesture();
  return engine;
}

export function play(cue: CueName, options?: PlayOptions): Promise<Voice | null> {
  return shared()?.engine.play(cue, options) ?? Promise.resolve(null);
}

export function cueCategory(cue: CueName): Category {
  return shared()?.engine.categoryOf(cue) ?? soft.cues[cue].category;
}

export function playCue(id: string, strikes: Cue, options?: PlayOptions): Promise<Voice | null> {
  return shared()?.engine.playCue(id, strikes, options) ?? Promise.resolve(null);
}

const silent: LiveFollow = { set() {}, stop() {} };

export function followLive(sound: 'friction', options?: { element?: Element }): LiveFollow {
  return shared()?.engine.followLive(sound, options) ?? silent;
}

export function unlockOnFirstGesture(): () => void {
  return shared()?.engine.unlockOnFirstGesture() ?? (() => {});
}

export function onSound(listener: SoundListener): () => void {
  const engine = shared()?.engine;
  if (engine) return engine.onSound(listener);
  let detach = () => {};
  const attach = (created: AudioEngine) => {
    detach = created.onSound(listener);
  };
  waiting.add(attach);
  return () => {
    waiting.delete(attach);
    detach();
  };
}
