import type { MotionValue } from '../value/motion-value.ts';
import type { Target } from './types.ts';

const holdsNumber = (
  value: MotionValue<number> | MotionValue<string>,
): value is MotionValue<number> => typeof value.get() === 'number';

export function motionValueTarget(value: MotionValue<number> | MotionValue<string>): Target {
  return {
    element: null,
    read: () => value.get(),
    write(values) {
      const next = Object.values(values)[0];
      if (next === undefined) return;
      if (holdsNumber(value)) value.set(Number(next));
      else value.set(String(next));
    },
    supportsWaapi: () => false,
  };
}
