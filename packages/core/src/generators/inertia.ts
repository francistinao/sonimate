import { spring } from './spring.ts';
import type { Generator, GeneratorState } from './types.ts';

export interface InertiaOptions {
  from: number;
  velocity: number;
  decelerationRate?: number;
  min?: number;
  max?: number;
  snapTo?: readonly number[];
  bounce?: number;
  duration?: number;
}

const restSpeed = 1;

export function projectInertia(
  from: number,
  velocityPerSecond: number,
  decelerationRate = 0.998,
): number {
  return from + ((velocityPerSecond / 1000) * decelerationRate) / (1 - decelerationRate);
}

function nearest(targets: readonly number[], value: number): number {
  let best = targets[0] ?? value;
  for (const target of targets) {
    if (Math.abs(target - value) < Math.abs(best - value)) best = target;
  }
  return best;
}

function handOff(
  options: InertiaOptions,
  delaySeconds: number,
  from: number,
  to: number,
  velocity: number,
  before: (atSeconds: number) => GeneratorState,
): Generator {
  const settle = spring({
    from,
    to,
    velocity,
    duration: options.duration ?? 0.5,
    bounce: options.bounce ?? 0,
  });
  return {
    durationSeconds: delaySeconds + settle.durationSeconds,
    peaks: settle.peaks.map((peak) => ({ ...peak, atSeconds: peak.atSeconds + delaySeconds })),
    next(atSeconds: number): GeneratorState {
      return atSeconds < delaySeconds ? before(atSeconds) : settle.next(atSeconds - delaySeconds);
    },
  };
}

export function inertia(options: InertiaOptions): Generator {
  const { from, velocity, min, max } = options;
  const rate = options.decelerationRate ?? 0.998;
  const tau = rate / (1000 * (1 - rate));
  const projection = projectInertia(from, velocity, rate);
  const decay = (atSeconds: number): GeneratorState => {
    const factor = Math.exp(-atSeconds / tau);
    return {
      value: from + velocity * tau * (1 - factor),
      velocity: velocity * factor,
      done: false,
    };
  };

  if (min !== undefined && from < min) return handOff(options, 0, from, min, velocity, decay);
  if (max !== undefined && from > max) return handOff(options, 0, from, max, velocity, decay);

  if (options.snapTo && options.snapTo.length > 0) {
    return handOff(options, 0, from, nearest(options.snapTo, projection), velocity, decay);
  }

  const bound =
    max !== undefined && projection > max
      ? max
      : min !== undefined && projection < min
        ? min
        : undefined;
  if (bound !== undefined) {
    const crossing = -tau * Math.log(1 - (bound - from) / (velocity * tau));
    return handOff(options, crossing, bound, bound, decay(crossing).velocity, decay);
  }

  const durationSeconds =
    Math.abs(velocity) <= restSpeed ? 0 : tau * Math.log(Math.abs(velocity) / restSpeed);
  return {
    durationSeconds,
    peaks: [],
    next(atSeconds: number): GeneratorState {
      if (atSeconds >= durationSeconds) return { value: projection, velocity: 0, done: true };
      return decay(atSeconds);
    },
  };
}
