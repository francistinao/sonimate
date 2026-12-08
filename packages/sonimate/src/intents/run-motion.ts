import { type CueName, play } from '@sonimate/audio';
import { type AnimationControls, animate, type Transition } from '@sonimate/core';
import type { IntentOptions, Keyframes } from './types.ts';

export function runMotion(
  element: Element,
  keyframes: Keyframes,
  cue: CueName | null,
  options: IntentOptions,
  fallback: Transition,
): AnimationControls | null {
  const audible = cue !== null && options.sound !== false;
  if (options.motion === false) {
    if (audible) void play(cue, { element });
    return null;
  }
  return animate(element, keyframes, {
    transition: options.transition ?? fallback,
    ...(audible ? { sound: { start: cue } } : {}),
  });
}

export const finishedOf = (controls: AnimationControls | null): Promise<void> =>
  controls?.finished ?? Promise.resolve();
