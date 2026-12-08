import type { Easing } from '../generators/easings.ts';

export interface StaggerOptions {
  from?: 'first' | 'last' | 'center' | number;
  ease?: Easing;
}

function originOf(from: StaggerOptions['from'], total: number): number {
  if (from === 'last') return total - 1;
  if (from === 'center') return (total - 1) / 2;
  return typeof from === 'number' ? from : 0;
}

export function stagger(
  each: number,
  options: StaggerOptions = {},
): (index: number, total: number) => number {
  return (index, total) => {
    const origin = originOf(options.from, total);
    const distance = Math.abs(index - origin);
    if (!options.ease) return distance * each;
    const farthest = Math.max(origin, total - 1 - origin);
    return farthest === 0 ? 0 : options.ease(distance / farthest) * farthest * each;
  };
}
