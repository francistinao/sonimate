import { describe, expect, it } from 'vitest';
import { easings } from '../generators/easings.ts';
import { spring } from '../generators/spring.ts';
import { springPresets } from '../generators/spring-presets.ts';
import { tween } from '../generators/tween.ts';
import { toLinearEasing } from './linear-easing.ts';

function progressValues(easing: string): number[] {
  return easing
    .slice('linear('.length, -1)
    .split(',')
    .map((stop) => Number.parseFloat(stop.trim().split(' ')[0] ?? ''));
}

describe('toLinearEasing', () => {
  it('samples a spring from 0 to 1 over its settle time', () => {
    const generator = spring({ from: 0, to: 1, ...springPresets.smooth });
    const { easing, durationMs } = toLinearEasing(generator, 0, 1);
    expect(easing.startsWith('linear(0,')).toBe(true);
    expect(easing.endsWith(', 1)')).toBe(true);
    expect(durationMs).toBe(Math.round(generator.durationSeconds * 1000));
  });

  it('keeps the overshoot of a bouncy spring', () => {
    const generator = spring({ from: 100, to: 200, ...springPresets.bouncy });
    const values = progressValues(toLinearEasing(generator, 100, 200).easing);
    expect(Math.max(...values)).toBeGreaterThan(1);
  });

  it('collapses a straight line to two stops', () => {
    const generator = tween({ keyframes: [0, 50], duration: 0.3, ease: easings.linear });
    expect(toLinearEasing(generator, 0, 50)).toEqual({ easing: 'linear(0, 1)', durationMs: 300 });
  });

  it('places kept stops at their time when points are dropped', () => {
    const generator = tween({ keyframes: [0, 1], duration: 1, ease: easings.easeIn });
    const { easing } = toLinearEasing(generator, 0, 1, 100);
    expect(easing).toMatch(/^linear\(0, (\d\.\d+ \d+(\.\d+)?%, )+1\)$/);
  });

  it('handles an animation that does not move', () => {
    const generator = spring({ from: 5, to: 5 });
    expect(toLinearEasing(generator, 5, 5)).toEqual({ easing: 'linear(0, 1)', durationMs: 0 });
  });
});
