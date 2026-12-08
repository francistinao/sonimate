import { describe, expect, it } from 'vitest';
import { stagger } from './stagger.ts';

const delays = (fn: (index: number, total: number) => number, total: number) =>
  Array.from({ length: total }, (_, index) => Number(fn(index, total).toFixed(6)));

describe('stagger', () => {
  it('spaces items from the first', () => {
    expect(delays(stagger(0.1), 4)).toEqual([0, 0.1, 0.2, 0.3]);
  });

  it('spaces items from the last', () => {
    expect(delays(stagger(0.1, { from: 'last' }), 4)).toEqual([0.3, 0.2, 0.1, 0]);
  });

  it('spreads out from the centre', () => {
    expect(delays(stagger(0.1, { from: 'center' }), 5)).toEqual([0.2, 0.1, 0, 0.1, 0.2]);
  });

  it('spreads out from a given index', () => {
    expect(delays(stagger(0.1, { from: 1 }), 4)).toEqual([0.1, 0, 0.1, 0.2]);
  });

  it('shapes the spacing with an easing but keeps the total span', () => {
    const eased = delays(stagger(0.1, { ease: (t) => t * t }), 5);
    expect(eased[0]).toBe(0);
    expect(eased[4]).toBe(0.4);
    expect(eased[1]).toBeCloseTo(0.025, 6);
  });
});
