import { type IconOptions, icon } from '../icons/icon.ts';
import { type CountControls, type CountOptions, count } from './count.ts';
import { type DragIntentOptions, drag } from './drag.ts';
import { type EffectIntentOptions, type EffectTrigger, effectIntent } from './effect.ts';
import { type EnterOptions, enter } from './enter.ts';
import { error } from './error.ts';
import { focus } from './focus.ts';
import { type HoverOptions, hover } from './hover.ts';
import { loading } from './loading.ts';
import { notify } from './notify.ts';
import { open } from './open.ts';
import { type PressOptions, press } from './press.ts';
import { progress } from './progress.ts';
import { type PullOptions, pull } from './pull.ts';
import { type ScrollIntentOptions, scrollIntent } from './scroll-intent.ts';
import { snap } from './snap.ts';
import { success } from './success.ts';
import { type SwipeOptions, swipe } from './swipe.ts';
import { type ToggleOptions, toggle } from './toggle.ts';
import type { DisclosureControls, IntentControls, PlayableControls } from './types.ts';
import { type TypingOptions, typing } from './typing.ts';

export type IntentName =
  | 'press'
  | 'toggle'
  | 'open'
  | 'notify'
  | 'success'
  | 'error'
  | 'drag'
  | 'enter'
  | 'icon'
  | 'effect'
  | 'swipe'
  | 'pull'
  | 'hover'
  | 'focus'
  | 'progress'
  | 'count'
  | 'loading'
  | 'typing'
  | 'scroll'
  | 'snap';

export type AnyIntentControls = IntentControls &
  Partial<
    Pick<PlayableControls, 'play'> &
      Pick<DisclosureControls, 'show' | 'hide'> &
      Pick<CountControls, 'set'>
  >;

export type AnyIntentOptions = PressOptions &
  ToggleOptions &
  DragIntentOptions &
  EnterOptions &
  SwipeOptions &
  PullOptions &
  HoverOptions &
  CountOptions &
  TypingOptions &
  ScrollIntentOptions &
  Omit<EffectIntentOptions, 'trigger'> &
  Partial<Pick<IconOptions, 'choreography'>> & { trigger?: EffectTrigger };

const inert: IntentControls = { dispose() {} };

const iconIntent = (element: HTMLElement, options: AnyIntentOptions = {}): AnyIntentControls => {
  const { choreography, trigger } = options;
  if (!choreography) return inert;
  const iconTrigger = trigger === 'click' || trigger === 'hover' ? trigger : 'manual';
  return icon(element, { ...options, choreography, trigger: trigger ? iconTrigger : 'click' });
};

const intents: Readonly<
  Record<IntentName, (element: HTMLElement, options?: AnyIntentOptions) => AnyIntentControls>
> = {
  press,
  toggle,
  open,
  notify,
  success,
  error,
  drag,
  enter,
  icon: iconIntent,
  effect: effectIntent,
  swipe,
  pull,
  hover,
  focus,
  progress,
  count,
  loading,
  typing,
  scroll: scrollIntent,
  snap,
};

export const isIntentName = (value: unknown): value is IntentName =>
  typeof value === 'string' && Object.hasOwn(intents, value);

export type IntentNames = IntentName | readonly IntentName[];

export const parseIntentNames = (value: string | undefined): IntentName[] => [
  ...new Set((value ?? '').split(/\s+/).filter(isIntentName)),
];

export function attachIntent(
  names: IntentNames,
  element: HTMLElement,
  options?: AnyIntentOptions,
): AnyIntentControls {
  const list = [...new Set(typeof names === 'string' ? [names] : names)].filter(isIntentName);
  const [only] = list;
  if (only && list.length === 1) return intents[only](element, options);
  const attached = list.map((name) => intents[name](element, options));
  const play = attached.find((controls) => controls.play)?.play;
  const show = attached.find((controls) => controls.show)?.show;
  const hide = attached.find((controls) => controls.hide)?.hide;
  const set = attached.find((controls) => controls.set)?.set;
  return {
    ...(play && { play }),
    ...(show && { show }),
    ...(hide && { hide }),
    ...(set && { set }),
    dispose() {
      for (const controls of attached) controls.dispose();
    },
  };
}
