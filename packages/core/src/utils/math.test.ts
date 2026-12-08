import { describe, expect, it } from 'vitest';
import { clamp, mix, progress } from './math.ts';

describe('math', () => {
  it('clamps into range', () => {
    expect(clamp(5, 0, 1)).toBe(1);
    expect(clamp(-5, 0, 1)).toBe(0);
    expect(clamp(0.5, 0, 1)).toBe(0.5);
  });

  it('mixes linearly and extrapolates', () => {
    expect(mix(10, 20, 0.25)).toBe(12.5);
    expect(mix(10, 20, 1.5)).toBe(25);
  });

  it('reports progress and survives a zero range', () => {
    expect(progress(10, 20, 15)).toBe(0.5);
    expect(progress(10, 10, 10)).toBe(0);
  });
});
