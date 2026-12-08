import { disclosure } from './disclosure.ts';
import type { DisclosureControls, IntentOptions } from './types.ts';

export function open(element: HTMLElement, options: IntentOptions = {}): DisclosureControls {
  return disclosure(element, options, {
    enter: { scale: [0.96, 1], opacity: [0, 1] },
    exit: { scale: 0.96, opacity: 0 },
    enterCue: 'open',
    exitCue: 'close',
    enterTransition: 'smooth',
    exitTransition: 'snappy',
  });
}
