import { type IconOptions, icon } from '../icons/icon.ts';
import { type DragIntentOptions, drag } from './drag.ts';
import { type EnterOptions, enter } from './enter.ts';
import { error } from './error.ts';
import { notify } from './notify.ts';
import { open } from './open.ts';
import { press } from './press.ts';
import { success } from './success.ts';
import { type ToggleOptions, toggle } from './toggle.ts';
import type { DisclosureControls, IntentControls, PlayableControls } from './types.ts';

export type IntentName =
  | 'press'
  | 'toggle'
  | 'open'
  | 'notify'
  | 'success'
  | 'error'
  | 'drag'
  | 'enter'
  | 'icon';

export type AnyIntentControls = IntentControls &
  Partial<Pick<PlayableControls, 'play'> & Pick<DisclosureControls, 'show' | 'hide'>>;

export type AnyIntentOptions = ToggleOptions &
  DragIntentOptions &
  EnterOptions &
  Partial<Pick<IconOptions, 'choreography' | 'trigger'>>;

const inert: IntentControls = { dispose() {} };

const iconIntent = (element: HTMLElement, options: AnyIntentOptions = {}): AnyIntentControls => {
  const { choreography } = options;
  return choreography ? icon(element, { ...options, choreography }) : inert;
};

const intents: Readonly<
  Record<IntentName, (element: HTMLElement, options?: AnyIntentOptions) => AnyIntentControls>
> = { press, toggle, open, notify, success, error, drag, enter, icon: iconIntent };

export const isIntentName = (value: unknown): value is IntentName =>
  typeof value === 'string' && Object.hasOwn(intents, value);

export function attachIntent(
  name: IntentName,
  element: HTMLElement,
  options?: AnyIntentOptions,
): AnyIntentControls {
  return intents[name](element, options);
}
