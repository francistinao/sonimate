import type { CurveTransition } from '../lib/curve.ts';
import type { Printable } from '../lib/literal.ts';
import { type Control, type DemoState, flag, num, text } from './types.ts';

export const transitionNames = ['smooth', 'snappy', 'bouncy', 'spring'] as const;

export type Preset = 'smooth' | 'snappy' | 'bouncy';

const isPreset = (name: string): name is Preset =>
  name === 'smooth' || name === 'snappy' || name === 'bouncy';

export const isCustomSpring = (state: DemoState) => text(state, 'transition') === 'spring';

export const transitionInitial = (preset: Preset) => ({
  transition: preset,
  duration: 0.5,
  bounce: 0.3,
});

export const transitionControls: readonly Control[] = [
  {
    kind: 'segmented',
    key: 'transition',
    label: 'Transition',
    hint: 'How it springs back',
    options: transitionNames,
    quick: true,
  },
  {
    kind: 'slider',
    key: 'duration',
    label: 'Duration',
    hint: 'Length of the spring',
    min: 0.15,
    max: 1.2,
    step: 0.05,
    unit: 's',
    enabledWhen: isCustomSpring,
  },
  {
    kind: 'slider',
    key: 'bounce',
    label: 'Bounce',
    hint: 'How far it overshoots',
    min: 0,
    max: 0.6,
    step: 0.05,
    enabledWhen: isCustomSpring,
  },
];

export const feedbackInitial = { sound: true, motion: true } as const;

export const feedbackControls: readonly Control[] = [
  { kind: 'switch', key: 'sound', label: 'Sound', hint: 'Plays its cues', quick: true },
  { kind: 'switch', key: 'motion', label: 'Motion', hint: 'Off keeps only the sound' },
];

export function transitionOf(state: DemoState): CurveTransition {
  const name = text(state, 'transition');
  if (isPreset(name)) return name;
  return { type: 'spring', duration: num(state, 'duration'), bounce: num(state, 'bounce') };
}

export function printableTransition(state: DemoState, fallback: Preset): Printable | undefined {
  const name = text(state, 'transition');
  if (name === fallback) return undefined;
  if (isPreset(name)) return name;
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

export function presetAttribute(state: DemoState, fallback: Preset): string | undefined {
  const name = text(state, 'transition');
  return isPreset(name) && name !== fallback ? name : undefined;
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
