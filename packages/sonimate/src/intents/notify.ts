import { disclosure } from './disclosure.ts';
import type { DisclosureControls, IntentOptions } from './types.ts';

export function notify(element: HTMLElement, options: IntentOptions = {}): DisclosureControls {
  const slides = getComputedStyle(element).translate === 'none';
  return disclosure(element, options, {
    enter: slides
      ? { translate: ['0px 12px', '0px 0px'], opacity: [0, 1] }
      : { scale: [0.96, 1], opacity: [0, 1] },
    exit: slides ? { translate: '0px 12px', opacity: 0 } : { scale: 0.96, opacity: 0 },
    enterCue: 'notify',
    exitCue: null,
    enterTransition: 'snappy',
    exitTransition: 'snappy',
  });
}
