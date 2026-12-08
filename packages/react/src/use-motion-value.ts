import { useState } from 'react';
import { type MotionValue, motionValue } from 'sonimate';

export function useMotionValue(initial: number): MotionValue<number>;
export function useMotionValue(initial: string): MotionValue<string>;
export function useMotionValue(
  initial: number | string,
): MotionValue<number> | MotionValue<string> {
  const [value] = useState(() =>
    typeof initial === 'number' ? motionValue(initial) : motionValue(initial),
  );
  return value;
}
