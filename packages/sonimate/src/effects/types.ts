import type { CueName, Travel } from '@sonimate/audio';
import type { Keyframe, Transition } from '@sonimate/core';
import type { Keyframes } from '../intents/types.ts';

export type Values = Readonly<Record<string, Keyframe>>;

export interface EffectSound {
  cue: CueName;
  atSeconds?: number;
  gainDb?: number;
  travel?: Travel;
}

interface EffectBase {
  name: string;
  transition: Transition;
  sound: readonly EffectSound[];
}

export interface EnterEffect extends EffectBase {
  kind: 'enter';
  values: Values;
  rest?: Values;
}

export interface ExitEffect extends EffectBase {
  kind: 'exit';
  values: Values;
  rest?: Values;
}

export interface AttentionEffect extends EffectBase {
  kind: 'attention';
  values: Keyframes;
}

export type Effect = EnterEffect | ExitEffect | AttentionEffect;

const kinds: ReadonlySet<unknown> = new Set(['enter', 'exit', 'attention']);

export const isEffect = (value: unknown): value is Effect =>
  typeof value === 'object' &&
  value !== null &&
  'kind' in value &&
  kinds.has(value.kind) &&
  'values' in value &&
  'sound' in value;
