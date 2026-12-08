import { describe, expect, it } from 'vitest';
import { easingCurves } from './easing-curve-table.ts';
import * as curves from './easing-curves.ts';

const all = Object.entries(curves);
const samples = Array.from({ length: 201 }, (_, index) => index / 200);

describe('easing curves', () => {
  it('ships thirty curves and a table of them', () => {
    expect(all).toHaveLength(30);
    expect(Object.keys(easingCurves).sort()).toEqual(all.map(([name]) => name).sort());
  });

  it.each(all)('%s starts at 0 and ends at 1', (_, curve) => {
    expect(Math.abs(curve(0))).toBeLessThan(1e-6);
    expect(Math.abs(curve(1) - 1)).toBeLessThan(1e-6);
  });

  it.each(all.filter(([name]) => /Sine|Quad|Cubic|Quart|Quint|Expo|Circ/.test(name)))(
    '%s is monotonic',
    (_, curve) => {
      for (let index = 1; index < samples.length; index++) {
        expect(curve(samples[index] ?? 0)).toBeGreaterThanOrEqual(
          curve(samples[index - 1] ?? 0) - 1e-9,
        );
      }
    },
  );

  it('overshoots with back curves', () => {
    expect(Math.min(...samples.map(curves.easeInBack))).toBeLessThan(-0.05);
    expect(Math.max(...samples.map(curves.easeOutBack))).toBeGreaterThan(1.05);
  });

  it('oscillates with elastic curves', () => {
    let crossings = 0;
    for (let index = 1; index < samples.length; index++) {
      const before = curves.easeOutElastic(samples[index - 1] ?? 0) - 1;
      const after = curves.easeOutElastic(samples[index] ?? 0) - 1;
      if (Math.sign(before) !== Math.sign(after) && after !== 0) crossings++;
    }
    expect(crossings).toBeGreaterThanOrEqual(2);
  });

  it('keeps bounce curves within 0 and 1', () => {
    for (const curve of [curves.easeInBounce, curves.easeOutBounce, curves.easeInOutBounce]) {
      for (const x of samples) {
        expect(curve(x)).toBeGreaterThanOrEqual(-1e-9);
        expect(curve(x)).toBeLessThanOrEqual(1 + 1e-9);
      }
    }
  });

  it.each([curves.easeInOutQuad, curves.easeInOutCubic, curves.easeInOutBack])(
    'in-out curve %# is symmetric',
    (curve) => {
      expect(curve(0.5)).toBeCloseTo(0.5, 3);
      for (const x of [0.1, 0.25, 0.4]) expect(curve(x) + curve(1 - x)).toBeCloseTo(1, 3);
    },
  );
});
