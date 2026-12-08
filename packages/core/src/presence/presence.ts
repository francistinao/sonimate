import { animate, releaseKeys } from '../animation/animate.ts';
import type { AnimationOptions } from '../animation/types.ts';
import { readStyle, toCssName } from '../targets/dom-style.ts';
import type { Keyframe } from '../targets/types.ts';
import { isCompatible, parseValue } from '../utils/parse-value.ts';

type Values = Readonly<Record<string, Keyframe>>;
type Frames = Readonly<Record<string, Keyframe | readonly Keyframe[]>>;

const computedOf = (element: Element, key: string) =>
  getComputedStyle(element).getPropertyValue(toCssName(key)).trim();

const needsRest = (element: Element, key: string, target: Keyframe) => {
  const computed = computedOf(element, key);
  return (
    computed === '' ||
    computed === 'none' ||
    !isCompatible(parseValue(computed), parseValue(target))
  );
};

function startingAt(element: Element, keyframes: Frames, rest: Values): Frames {
  return Object.fromEntries(
    Object.entries(keyframes).map(([key, value]) => {
      const from = rest[key];
      const single = typeof value === 'string' || typeof value === 'number';
      const start = from !== undefined && single && needsRest(element, key, value);
      return [key, start ? [from, value] : value];
    }),
  );
}

export function exitElement(
  element: Element,
  keyframes: Frames,
  options?: AnimationOptions,
  rest?: Values,
): Promise<void> {
  const frames = rest ? startingAt(element, keyframes, rest) : keyframes;
  return animate(element, frames, options).finished;
}

export async function enterElement(
  element: HTMLElement | SVGElement,
  from: Values,
  options?: AnimationOptions,
  rest?: Values,
): Promise<void> {
  const keys = Object.keys(from);
  releaseKeys(element, keys);
  for (const key of keys) element.style.removeProperty(key);
  const restingOf = (key: string) => {
    const fallback = rest?.[key];
    const target = from[key];
    return fallback !== undefined && target !== undefined && needsRest(element, key, target)
      ? fallback
      : readStyle(element, key);
  };
  const resting = Object.fromEntries(keys.map((key) => [key, restingOf(key)]));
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
