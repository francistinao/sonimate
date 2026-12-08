import { prefersReducedMotion } from '@sonimate/core';
import { scroll } from '@sonimate/core/scroll';
import type { IntentControls, IntentOptions } from './types.ts';

export type ScrollPreset = 'parallax' | 'fade' | 'progress';

export interface ScrollIntentOptions extends IntentOptions {
  preset?: ScrollPreset;
  speed?: number;
}

export function scrollIntent(
  element: HTMLElement,
  options: ScrollIntentOptions = {},
): IntentControls {
  const preset = options.preset ?? 'fade';
  if (preset === 'progress') {
    const fill = element.querySelector<HTMLElement>('[data-part="fill"]');
    const scrubs = [
      scroll(element, { '--sonimate-scroll': [0, 1] }, { range: 'start-end' }),
      ...(fill ? [scroll(fill, { scale: ['0 1', '1 1'] }, { range: 'start-end' })] : []),
    ];
    return {
      dispose() {
        for (const scrub of scrubs) scrub.dispose();
      },
    };
  }
  if (options.motion === false || prefersReducedMotion()) return { dispose() {} };
  const travel = (options.speed ?? 0.2) * 100;
  return scroll(
    element,
    preset === 'parallax'
      ? { translate: [`0px ${travel}px`, `0px ${-travel}px`] }
      : { opacity: [0, 1, 1, 0], scale: [0.96, 1, 1, 0.96] },
  );
}
