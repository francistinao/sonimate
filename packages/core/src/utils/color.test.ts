import { describe, expect, it } from 'vitest';
import { isColor, mixColor } from './color.ts';

function channels(color: string): number[] {
  return (color.match(/-?\d*\.?\d+/g) ?? []).map(Number);
}

describe('mixColor', () => {
  it('returns the endpoints at 0 and 1', () => {
    expect(mixColor('#ff0000', '#0000ff', 0)).toBe('rgb(255 0 0 / 1)');
    expect(mixColor('#f00', 'rgb(0, 0, 255)', 1)).toBe('rgb(0 0 255 / 1)');
  });

  it('mixes in OKLab, not in sRGB', () => {
    const middle = mixColor('#ff0000', '#0000ff', 0.5);
    expect(middle).not.toBe('rgb(128 0 128 / 1)');
    const [r = -1, g = -1, b = -1] = channels(middle);
    for (const channel of [r, g, b]) {
      expect(channel).toBeGreaterThanOrEqual(0);
      expect(channel).toBeLessThanOrEqual(255);
    }
  });

  it('mixes alpha linearly', () => {
    expect(channels(mixColor('rgba(0, 0, 0, 0)', 'rgb(0 0 0 / 1)', 0.25))[3]).toBeCloseTo(0.25, 6);
  });

  it('recognises supported colours', () => {
    expect(isColor('#abc')).toBe(true);
    expect(isColor('rgba(1, 2, 3, 0.5)')).toBe(true);
    expect(isColor('10px')).toBe(false);
  });
});
