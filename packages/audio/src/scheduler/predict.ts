import type { Generator, GeneratorState } from '@sonimate/core';

export interface Crossing {
  atSeconds: number;
  value: number;
  speed: number;
}

const stepSeconds = 0.001;

export function crossings(generator: Generator, values: readonly number[]): Crossing[] {
  const found: Crossing[] = [];
  const steps = Math.ceil(generator.durationSeconds / stepSeconds);
  let previous: GeneratorState = generator.next(0);
  let previousSeconds = 0;
  for (let step = 1; step <= steps; step++) {
    const seconds = Math.min(step * stepSeconds, generator.durationSeconds);
    const state = generator.next(seconds);
    for (const value of values) {
      const before = previous.value - value;
      const after = state.value - value;
      if ((before < 0 && after >= 0) || (before > 0 && after <= 0)) {
        const fraction = before / (before - after);
        found.push({
          atSeconds: previousSeconds + fraction * (seconds - previousSeconds),
          value,
          speed: Math.abs(previous.velocity + fraction * (state.velocity - previous.velocity)),
        });
      }
    }
    previous = state;
    previousSeconds = seconds;
  }
  return found.sort((a, b) => a.atSeconds - b.atSeconds);
}

export function atProgress(
  generator: Generator,
  from: number,
  to: number,
  progress: number,
): number | null {
  if (progress === 0) return 0;
  const [first] = crossings(generator, [from + (to - from) * progress]);
  return first ? first.atSeconds : null;
}
