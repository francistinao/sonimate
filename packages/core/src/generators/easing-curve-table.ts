import * as curves from './easing-curves.ts';
import type { Easing } from './easings.ts';

export type EasingCurveName = keyof typeof curves;

export const easingCurves: Readonly<Record<EasingCurveName, Easing>> = { ...curves };
