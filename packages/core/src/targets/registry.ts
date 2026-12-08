import type { MotionValue } from '../value/motion-value.ts';
import { domStyleTarget } from './dom-style.ts';
import { motionValueTarget } from './motion-value-target.ts';
import { objectTarget } from './object.ts';
import { svgTarget } from './svg.ts';
import type { Target } from './types.ts';

interface Registration {
  test: (target: unknown) => boolean;
  create: (target: unknown) => Target;
}

const custom: Registration[] = [];

export function defineTarget(
  test: (target: unknown) => boolean,
  create: (target: unknown) => Target,
): void {
  custom.unshift({ test, create });
}

export const isMotionValue = (
  target: unknown,
): target is MotionValue<number> | MotionValue<string> =>
  typeof target === 'object' &&
  target !== null &&
  'getVelocity' in target &&
  'set' in target &&
  'get' in target;

export function resolveTarget(target: unknown): Target {
  for (const registration of custom) {
    if (registration.test(target)) return registration.create(target);
  }
  if (isMotionValue(target)) return motionValueTarget(target);
  if (typeof SVGElement !== 'undefined' && target instanceof SVGElement) return svgTarget(target);
  if (typeof HTMLElement !== 'undefined' && target instanceof HTMLElement) {
    return domStyleTarget(target);
  }
  if (typeof target === 'object' && target !== null) {
    return objectTarget(target);
  }
  throw new TypeError(`Sonimate cannot animate a value of type ${typeof target}`);
}
