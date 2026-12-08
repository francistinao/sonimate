import { disclosure } from './disclosure.ts';
import type { DisclosureControls, IntentOptions } from './types.ts';

export function notify(element: HTMLElement, options: IntentOptions = {}): DisclosureControls {
  return disclosure(element, options, {
    enter: { translate: ['0px 12px', '0px 0px'], opacity: [0, 1] },
    exit: { translate: '0px 12px', opacity: 0 },
    enterCue: 'notify',
    exitCue: null,
    enterTransition: 'snappy',
    exitTransition: 'snappy',
  });
}
