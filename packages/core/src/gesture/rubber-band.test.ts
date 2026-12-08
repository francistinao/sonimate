import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { rubberBand } from './rubber-band.ts';

describe('rubberBand', () => {
  it('matches the elastic curve at a known point', () => {
    expect(rubberBand(90, 100)).toBeCloseTo((1 - 1 / ((90 * 0.55) / 100 + 1)) * 100, 6);
  });

  it('grows with the overshoot but never reaches the dimension', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1e5, noNaN: true }),
        fc.double({ min: 0, max: 1e5, noNaN: true }),
        fc.double({ min: 1, max: 2000, noNaN: true }),
        (a, b, dimension) => {
          const [low, high] = a < b ? [a, b] : [b, a];
          expect(rubberBand(low, dimension)).toBeLessThanOrEqual(rubberBand(high, dimension));
          expect(rubberBand(high, dimension)).toBeLessThan(dimension);
        },
      ),
    );
  });

  it('is symmetric for pulls in the other direction', () => {
    expect(rubberBand(-40, 200)).toBeCloseTo(-rubberBand(40, 200), 9);
  });
});
