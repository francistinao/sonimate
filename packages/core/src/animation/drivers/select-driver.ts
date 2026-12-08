import type { Target } from '../../targets/types.ts';
import type { AnimationOptions } from '../types.ts';

export function selectDriver(
  target: Target,
  keys: readonly string[],
  options: AnimationOptions,
): 'waapi' | 'frame' {
  if (options.onUpdate) return 'frame';
  if (typeof target.element?.animate !== 'function') return 'frame';
  return target.supportsWaapi(keys) ? 'waapi' : 'frame';
}
