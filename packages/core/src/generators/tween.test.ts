import { describe, expect, it } from 'vitest';
import { easings } from './easings.ts';
import { tween } from './tween.ts';

describe('tween', () => {
  it('passes through keyframes at their times', () => {
    const t = tween({ keyframes: [0, 10, 0], duration: 1, times: [0, 0.2, 1] });
    expect(t.next(0.2).value).toBeCloseTo(10, 6);
    expect(t.next(1)).toEqual({ value: 0, velocity: 0, done: true });
    expect(t.next(2).value).toBe(0);
    expect(t.durationSeconds).toBe(1);
    expect(t.peaks).toEqual([]);
  });

  it('reports velocity in units per second', () => {
    const t = tween({ keyframes: [0, 100], duration: 2, ease: easings.linear });
    expect(t.next(1).velocity).toBeCloseTo(50, 3);
  });

  it('applies one easing per segment', () => {
    const t = tween({
      keyframes: [0, 10, 20],
      duration: 2,
      ease: [easings.linear, easings.easeIn],
    });
    expect(t.next(0.5).value).toBeCloseTo(5, 6);
    expect(t.next(1.5).value).toBeLessThan(15);
  });

  it('spreads keyframes evenly without times', () => {
    const t = tween({ keyframes: [0, 10, 20], duration: 1, ease: easings.linear });
    expect(t.next(0.5).value).toBeCloseTo(10, 6);
  });

  it('rejects times that do not match the keyframes', () => {
    expect(() => tween({ keyframes: [0, 1], duration: 1, times: [0, 0.5, 1] })).toThrow(RangeError);
  });
});
