import * as attention from './attention-effects.ts';
import * as enter from './enter-effects.ts';
import * as exit from './exit-effects.ts';
import type { Effect } from './types.ts';

export type EffectName = keyof typeof enter | keyof typeof exit | keyof typeof attention;

export const effects: Readonly<Record<EffectName, Effect>> = { ...enter, ...exit, ...attention };
