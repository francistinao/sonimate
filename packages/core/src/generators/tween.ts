import { mix } from '../utils/math.ts';
import { type Easing, easings } from './easings.ts';
import type { Generator, GeneratorState } from './types.ts';

export interface TweenOptions {
  keyframes: readonly number[];
  duration: number;
  ease?: Easing | readonly Easing[];
  times?: readonly number[];
}

const velocityWindow = 0.001;

export function tween(options: TweenOptions): Generator {
  const { keyframes, duration } = options;
  const segments = keyframes.length - 1;
  const times = options.times ?? keyframes.map((_, i) => (segments === 0 ? 0 : i / segments));
  if (times.length !== keyframes.length) {
    throw new RangeError(`times has ${times.length} entries but keyframes has ${keyframes.length}`);
  }
  const easeFor = (segment: number): Easing => {
    const { ease } = options;
    if (ease === undefined) return easings.easeInOut;
    if (typeof ease === 'function') return ease;
    return ease[segment] ?? easings.linear;
  };
  const last = keyframes[segments] ?? 0;

  const valueAt = (seconds: number): number => {
    const progress = duration <= 0 ? 1 : Math.min(1, Math.max(0, seconds / duration));
    let segment = 0;
    while (segment < segments - 1 && progress > (times[segment + 1] ?? 1)) segment++;
    const start = times[segment] ?? 0;
    const end = times[segment + 1] ?? 1;
    const local = end === start ? 1 : (progress - start) / (end - start);
    return mix(keyframes[segment] ?? last, keyframes[segment + 1] ?? last, easeFor(segment)(local));
  };

  return {
    durationSeconds: duration,
    peaks: [],
    next(atSeconds: number): GeneratorState {
      if (atSeconds >= duration) return { value: last, velocity: 0, done: true };
      const before = valueAt(Math.max(0, atSeconds - velocityWindow / 2));
      const after = valueAt(atSeconds + velocityWindow / 2);
      return {
        value: valueAt(atSeconds),
        velocity: (after - before) / velocityWindow,
        done: false,
      };
    },
  };
}
