import { animate, releaseKeys } from '../animation/animate.ts';
import type { AnimationOptions } from '../animation/types.ts';
import { readStyle } from '../targets/dom-style.ts';
import type { Keyframe } from '../targets/types.ts';

type Values = Readonly<Record<string, Keyframe>>;

export function exitElement(
  element: Element,
  keyframes: Readonly<Record<string, Keyframe | readonly Keyframe[]>>,
  options?: AnimationOptions,
): Promise<void> {
  return animate(element, keyframes, options).finished;
}

export async function enterElement(
  element: HTMLElement | SVGElement,
  from: Values,
  options?: AnimationOptions,
): Promise<void> {
  const keys = Object.keys(from);
  releaseKeys(element, keys);
  for (const key of keys) element.style.removeProperty(key);
  const resting = Object.fromEntries(keys.map((key) => [key, readStyle(element, key)]));
  const keyframes = Object.fromEntries(
    keys.map((key) => [key, [from[key] ?? 0, resting[key] ?? 0]]),
  );
  const controls = animate(element, keyframes, options);
  await controls.finished;
  for (const key of keys) {
    if (String(readStyle(element, key)) === String(resting[key])) {
      element.style.removeProperty(key);
    }
  }
}
