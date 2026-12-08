import { describe, expect, it } from 'vitest';
import { depthFromScale } from './depth.ts';
import { panFromRect } from './stereo.ts';

describe('spatial mapping', () => {
  it('pans by the element centre across the viewport', () => {
    expect(panFromRect({ left: 0, width: 0 }, 1000)).toBeCloseTo(-0.6);
    expect(panFromRect({ left: 450, width: 100 }, 1000)).toBeCloseTo(0);
    expect(panFromRect({ left: 1000, width: 0 }, 1000)).toBeCloseTo(0.6);
    expect(panFromRect({ left: -500, width: 0 }, 1000)).toBeCloseTo(-0.6);
    expect(panFromRect({ left: 0, width: 0 }, 1000, 0.3)).toBeCloseTo(-0.3);
  });

  it('dims and darkens smaller elements', () => {
    expect(depthFromScale(1)).toEqual({ gain: 1, cutoffHz: 20000 });
    const half = depthFromScale(0.5);
    expect(half.gain).toBeGreaterThanOrEqual(0.7);
    expect(half.cutoffHz).toBeGreaterThanOrEqual(4000);
    let previous = depthFromScale(0.25);
    for (let scale = 0.3; scale <= 1; scale += 0.05) {
      const next = depthFromScale(scale);
      expect(next.gain).toBeGreaterThanOrEqual(previous.gain);
      expect(next.cutoffHz).toBeGreaterThanOrEqual(previous.cutoffHz);
      previous = next;
    }
  });
});
