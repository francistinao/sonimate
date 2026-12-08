import { drag } from './drag.ts';
import { error } from './error.ts';
import { notify } from './notify.ts';
import { open } from './open.ts';
import { press } from './press.ts';
import { success } from './success.ts';
import { toggle } from './toggle.ts';
import type {
  DisclosureControls,
  IntentControls,
  IntentOptions,
  PlayableControls,
} from './types.ts';

export type IntentName = 'press' | 'toggle' | 'open' | 'notify' | 'success' | 'error' | 'drag';

export type AnyIntentControls = IntentControls &
  Partial<Pick<PlayableControls, 'play'> & Pick<DisclosureControls, 'show' | 'hide'>>;

const intents: Readonly<
  Record<IntentName, (element: HTMLElement, options?: IntentOptions) => AnyIntentControls>
> = { press, toggle, open, notify, success, error, drag };

export const isIntentName = (value: unknown): value is IntentName =>
  typeof value === 'string' && Object.hasOwn(intents, value);

export function attachIntent(
  name: IntentName,
  element: HTMLElement,
  options?: IntentOptions,
): AnyIntentControls {
  return intents[name](element, options);
}
