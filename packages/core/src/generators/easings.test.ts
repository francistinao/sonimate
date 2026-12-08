import { describe, expect, it } from 'vitest';
import { cubicBezier, easings, steps } from './easings.ts';

describe('easings', () => {
  it('starts at 0 and ends at 1', () => {
    for (const ease of [...Object.values(easings), cubicBezier(0.2, 1.4, 0.4, 1), steps(3)]) {
      expect(ease(0)).toBeCloseTo(0, 6);
      expect(ease(1)).toBeCloseTo(1, 6);
    }
  });

  it('solves cubic-bezier curves', () => {
    expect(cubicBezier(0.42, 0, 0.58, 1)(0.5)).toBeCloseTo(0.5, 4);
    expect(easings.easeIn(0.5)).toBeLessThan(0.5);
    expect(easings.easeOut(0.5)).toBeGreaterThan(0.5);
    expect(easings.linear(0.3)).toBe(0.3);
  });

  it('jumps in steps', () => {
    expect(steps(4)(0.3)).toBe(0.25);
    expect(steps(4, 'start')(0.3)).toBe(0.5);
  });
});
