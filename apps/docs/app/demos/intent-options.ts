import type { Transition } from 'sonimate';
import type { Printable } from '../lib/literal.ts';
import { type Control, type DemoState, flag, num, text } from './types.ts';

export const transitionNames = ['default', 'smooth', 'snappy', 'bouncy', 'spring'] as const;

const isSpring = (state: DemoState) => text(state, 'transition') === 'spring';

export const transitionInitial = { transition: 'default', duration: 0.5, bounce: 0.3 } as const;

export const transitionControls: readonly Control[] = [
  {
    kind: 'segmented',
    key: 'transition',
    label: 'Transition',
    options: transitionNames,
    quick: true,
  },
  {
    kind: 'slider',
    key: 'duration',
    label: 'Duration',
    min: 0.15,
    max: 1.2,
    step: 0.05,
    unit: 's',
    enabledWhen: isSpring,
  },
  {
    kind: 'slider',
    key: 'bounce',
    label: 'Bounce',
    min: 0,
    max: 0.6,
    step: 0.05,
    enabledWhen: isSpring,
  },
];

export const feedbackInitial = { sound: true, motion: true } as const;

export const feedbackControls: readonly Control[] = [
  { kind: 'switch', key: 'sound', label: 'Sound', quick: true },
  { kind: 'switch', key: 'motion', label: 'Motion' },
];

export function transitionOf(state: DemoState): Transition | undefined {
  const name = text(state, 'transition');
  if (name === 'smooth' || name === 'snappy' || name === 'bouncy') return name;
  if (name === 'spring') {
    return { type: 'spring', duration: num(state, 'duration'), bounce: num(state, 'bounce') };
  }
  return undefined;
}

export function printableTransition(state: DemoState): Printable | undefined {
  const transition = transitionOf(state);
  if (transition === undefined || typeof transition === 'string') return transition;
  return { type: 'spring', duration: num(state, 'duration'), bounce: num(state, 'bounce') };
}

export function feedbackOf(state: DemoState): { sound?: false; motion?: false } {
  return {
    ...(flag(state, 'sound') ? {} : { sound: false as const }),
    ...(flag(state, 'motion') ? {} : { motion: false as const }),
  };
}

export function htmlAttributes(attributes: Readonly<Record<string, string | undefined>>): string {
  return Object.entries(attributes)
    .flatMap(([name, value]) => (value === undefined ? [] : [` data-sonimate-${name}="${value}"`]))
    .join('');
}

export function feedbackAttributes(state: DemoState): Record<string, string | undefined> {
  return {
    sound: flag(state, 'sound') ? undefined : 'false',
    motion: flag(state, 'motion') ? undefined : 'false',
  };
}

export function presetAttribute(state: DemoState): string | undefined {
  const name = text(state, 'transition');
  return name === 'smooth' || name === 'snappy' || name === 'bouncy' ? name : undefined;
}

export const optInFeedbackInitial = { sound: false, motion: true } as const;

export function optInFeedbackOf(state: DemoState): { sound?: true; motion?: false } {
  return {
    ...(flag(state, 'sound') ? { sound: true as const } : {}),
    ...(flag(state, 'motion') ? {} : { motion: false as const }),
  };
}

export function optInFeedbackAttributes(state: DemoState): Record<string, string | undefined> {
  return {
    sound: flag(state, 'sound') ? 'true' : undefined,
    motion: flag(state, 'motion') ? undefined : 'false',
  };
}
