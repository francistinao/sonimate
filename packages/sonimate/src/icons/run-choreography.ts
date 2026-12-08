import { playCue } from '@sonimate/audio';
import type { AnimationControls } from '@sonimate/core';
import { runMotion } from '../intents/run-motion.ts';
import type { IntentOptions } from '../intents/types.ts';
import type { Choreography, ChoreographyPart } from './choreography.ts';

export interface ChoreographyOptions extends IntentOptions {
  signal?: AbortSignal;
}

const isStyled = (element: Element): element is HTMLElement | SVGElement =>
  element instanceof HTMLElement || element instanceof SVGElement;

function animatePart(
  element: HTMLElement | SVGElement,
  part: ChoreographyPart,
  options: ChoreographyOptions,
): AnimationControls | null {
  if (part.origin) {
    element.style.transformBox = 'fill-box';
    element.style.transformOrigin = part.origin;
  }
  const partOptions = part.transition ? { ...options, transition: part.transition } : options;
  return runMotion(
    element,
    part.keyframes,
    null,
    partOptions,
    'snappy',
    part.delay ? { delay: part.delay } : {},
  );
}

export async function runChoreography(
  icon: Element,
  choreography: Choreography,
  options: ChoreographyOptions = {},
): Promise<void> {
  const { signal } = options;
  if (signal?.aborted) return;
  if (options.sound !== false) {
    void playCue(choreography.name, choreography.strikes, {
      element: icon,
      ...(signal ? { signal } : {}),
    });
  }
  if (options.motion === false) return;
  const parts = [...icon.querySelectorAll('[data-part]')].filter(isStyled).flatMap((element) => {
    const name = element.getAttribute('data-part') ?? '';
    const part = Object.hasOwn(choreography.parts, name) ? choreography.parts[name] : undefined;
    return part ? [{ element, part, controls: animatePart(element, part, options) }] : [];
  });
  signal?.addEventListener(
    'abort',
    () => {
      for (const { controls } of parts) controls?.stop();
    },
    { once: true },
  );
  await Promise.all(parts.map(({ controls }) => controls?.finished));
  if (signal?.aborted) return;
  for (const { element, part } of parts) {
    if (!part.origin) continue;
    element.style.removeProperty('transform-box');
    element.style.removeProperty('transform-origin');
  }
}
