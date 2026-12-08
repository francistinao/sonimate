import { easings } from '../generators/easings.ts';
import { inertia } from '../generators/inertia.ts';
import { spring } from '../generators/spring.ts';
import { springPresets } from '../generators/spring-presets.ts';
import { tween } from '../generators/tween.ts';
import type { Generator } from '../generators/types.ts';
import type { Transition } from './types.ts';

function springParams(transition: Transition) {
  if (typeof transition === 'string') return springPresets[transition];
  if (transition.type !== 'spring') return springPresets.smooth;
  const { type: _type, ...params } = transition;
  return params;
}

export function createGenerator(
  transition: Transition,
  keyframes: readonly number[],
  velocity: number,
): Generator {
  const from = keyframes[0] ?? 0;
  const to = keyframes[keyframes.length - 1] ?? from;
  if (typeof transition !== 'string' && transition.type === 'tween') {
    return tween({
      keyframes,
      duration: transition.duration,
      ...(transition.ease ? { ease: transition.ease } : {}),
      ...(transition.times ? { times: transition.times } : {}),
    });
  }
  if (typeof transition !== 'string' && transition.type === 'inertia') {
    const { type: _type, velocity: release, ...rest } = transition;
    return inertia({ ...rest, from, velocity: release ?? velocity });
  }
  const params = springParams(transition);
  const settle = spring({ from, to, velocity, ...params });
  if (keyframes.length <= 2) return settle;
  return tween({ keyframes, duration: settle.durationSeconds, ease: easings.easeInOut });
}
