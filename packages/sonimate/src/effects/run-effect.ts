import { cueCategory, play } from '@sonimate/audio';
import { animate, prefersReducedMotion, releaseKeys } from '@sonimate/core';
import { enterElement, exitElement } from '@sonimate/core/presence';
import { prepareAudio } from '../intents/run-motion.ts';
import type { IntentOptions } from '../intents/types.ts';
import type { Effect, EffectSound } from './types.ts';

type Styled = HTMLElement | SVGElement;

export interface RunEffectOptions extends IntentOptions {
  delay?: number;
}

export interface EffectRun {
  readonly finished: Promise<void>;
  stop(): void;
}

const running = new WeakMap<Element, EffectRun>();

function playSounds(
  element: Styled,
  sounds: readonly EffectSound[],
  startMs: number,
  signal: AbortSignal,
): void {
  const reduced = prefersReducedMotion();
  for (const sound of sounds) {
    if (reduced && cueCategory(sound.cue) === 'motion') continue;
    void play(sound.cue, {
      element,
      signal,
      atMs: startMs + (sound.atSeconds ?? 0) * 1000,
      ...(sound.gainDb === undefined ? {} : { gainDb: sound.gainDb }),
      ...(sound.travel === undefined ? {} : { travel: sound.travel }),
    });
  }
}

function clearKeys(element: Styled, keys: readonly string[]): void {
  for (const key of keys) element.style.removeProperty(key);
}

function startMotion(element: Styled, effect: Effect, options: RunEffectOptions): Promise<void> {
  const transition = { transition: options.transition ?? effect.transition };
  if (effect.kind === 'enter') {
    return enterElement(element, effect.values, transition, effect.rest).then(() =>
      clearKeys(element, Object.keys(effect.values)),
    );
  }
  if (effect.kind === 'exit') {
    const overflow = effect.name === 'collapse' ? element.style.overflow : null;
    if (overflow !== null) element.style.overflow = 'hidden';
    return exitElement(element, effect.values, transition, effect.rest).then(() => {
      if (overflow !== null) element.style.overflow = overflow;
    });
  }
  return animate(element, effect.values, transition).finished.then(() =>
    clearKeys(element, Object.keys(effect.values)),
  );
}

export function runEffect(
  element: Styled,
  effect: Effect,
  options: RunEffectOptions = {},
): EffectRun {
  running.get(element)?.stop();
  prepareAudio(options);
  const delayMs = (options.delay ?? 0) * 1000;
  const sounds = new AbortController();
  if (options.sound !== false) {
    playSounds(element, effect.sound, performance.now() + delayMs, sounds.signal);
  }
  let timer = 0;
  let settle = () => {};
  const finished = new Promise<void>((resolve) => {
    settle = resolve;
  });
  const begin = () => {
    if (options.motion === false) {
      settle();
      return;
    }
    startMotion(element, effect, options).then(settle, settle);
  };
  if (delayMs > 0) timer = window.setTimeout(begin, delayMs);
  else begin();

  const run: EffectRun = {
    finished,
    stop() {
      clearTimeout(timer);
      sounds.abort();
      const keys = Object.keys(effect.values);
      releaseKeys(element, keys);
      if (effect.kind !== 'exit') clearKeys(element, keys);
      if (running.get(element) === run) running.delete(element);
      settle();
    },
  };
  running.set(element, run);
  void finished.then(() => {
    if (running.get(element) === run) running.delete(element);
  });
  return run;
}
