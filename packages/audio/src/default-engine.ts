import { attachSound } from './bindings/attach-sound.ts';
import {
  type AudioEngine,
  type AudioOptions,
  createAudio,
  type LiveFollow,
  type PlayOptions,
  type Voice,
} from './engine/create-audio.ts';
import { soft } from './palette/soft.ts';
import type { Category, CueName } from './palette/types.ts';
import type { Cue } from './sources/cue.ts';

interface SharedAudio {
  engine: AudioEngine;
  detach: () => void;
}

const sharedKey = Symbol.for('sonimate.audio');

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
