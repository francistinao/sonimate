import { type CueName, play } from '@sonimate/audio';
import { type AnimationControls, animate, type Keyframe, type Transition } from '@sonimate/core';
import type { IntentOptions } from './types.ts';

export function runMotion(
  element: Element,
  keyframes: Readonly<Record<string, Keyframe | readonly Keyframe[]>>,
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
