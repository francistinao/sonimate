import { type CueName, configureAudio, play } from '@sonimate/audio';
import {
  type AnimationControls,
  type AnimationOptions,
  animate,
  type Transition,
} from '@sonimate/core';
import type { IntentOptions, Keyframes } from './types.ts';

const atRest: Readonly<Record<string, (value: string) => boolean>> = {
  scale: (value) => value === '1',
  opacity: (value) => value === '1',
  rotate: (value) => /(^|\s)0(deg)?$/.test(value),
  translate: (value) => /^0(px)?( 0(px)?)?$/.test(value),
};

export function prepareAudio(options: IntentOptions): void {
  if (options.sound !== false) configureAudio();
}

export function playCue(element: Element, cue: CueName, options: IntentOptions): void {
  if (options.sound !== false) void play(cue, { element });
}

function handBack(element: HTMLElement | SVGElement, keys: readonly string[]): void {
  for (const key of keys) {
    if (atRest[key]?.(element.style.getPropertyValue(key))) element.style.removeProperty(key);
  }
}

export function runMotion(
  element: HTMLElement | SVGElement,
  keyframes: Keyframes,
  cue: CueName | null,
  options: IntentOptions,
  fallback: Transition,
  extra: AnimationOptions = {},
): AnimationControls | null {
  if (cue !== null) playCue(element, cue, options);
  if (options.motion === false) return null;
  const controls = animate(element, keyframes, {
    ...extra,
    transition: options.transition ?? fallback,
  });
  void controls.finished.then(() => handBack(element, Object.keys(keyframes)));
  return controls;
}

export const finishedOf = (controls: AnimationControls | null): Promise<void> =>
  controls?.finished ?? Promise.resolve();

export function repeat(cycle: (first: boolean) => AnimationControls): () => void {
  let stopped = false;
  let current = cycle(true);
  const again = () => {
    if (stopped) return;
    current = cycle(false);
    void current.finished.then(again);
  };
  void current.finished.then(again);
  return () => {
    stopped = true;
    current.stop();
  };
}
