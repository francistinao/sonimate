import { easings, predictDuration } from 'sonimate';
import { describe, expect, it } from 'vitest';
import { curveOf, momentTimes } from './curve.ts';

const values = (curve: ReturnType<typeof curveOf>) => curve.points.map(([, value]) => value);

describe('curveOf', () => {
  it('draws a smooth spring that settles without overshoot', () => {
    const curve = curveOf('smooth');
    expect(values(curve).at(-1)).toBeCloseTo(1, 3);
    expect(Math.max(...values(curve))).toBeLessThanOrEqual(1 + 1e-3);
    expect(curve.durationSeconds).toBe(predictDuration('smooth'));
  });

  it('draws the overshoot of a bouncy spring', () => {
    const curve = curveOf('bouncy');
    expect(Math.max(...values(curve))).toBeGreaterThan(1.02);
    expect(curve.peaks.length).toBeGreaterThanOrEqual(1);
  });

  it('draws a tween with its easing', () => {
    const curve = curveOf({ type: 'tween', duration: 0.3, ease: easings.linear });
    const middle = curve.points.find(([time]) => Math.abs(time - 0.15) < 0.002);
    expect(middle?.[1]).toBeCloseTo(0.5, 2);
  });
});

describe('momentTimes', () => {
  it('places sounds at the start and the settle', () => {
    const curve = curveOf('smooth');
    expect(momentTimes(['start', 'settle'], curve)).toEqual([0, curve.durationSeconds]);
  });

  it('places a progress point where the motion reaches it, like the at binding', () => {
    const linear = curveOf({ type: 'tween', duration: 1 }, 100);
    expect(momentTimes([{ at: 0.5 }], linear)[0]).toBeCloseTo(0.5, 2);
    const spring = curveOf('smooth');
    const [reached = 0] = momentTimes([{ at: 0.5 }], spring);
    expect(reached).toBeLessThan(spring.durationSeconds / 2);
    expect(spring.points.find(([time]) => time >= reached)?.[1]).toBeGreaterThanOrEqual(0.5);
  });

  it('places impacts on the overshoot peaks', () => {
    const curve = curveOf('bouncy');
    expect(momentTimes(['impact'], curve)).toEqual(curve.peaks.map((peak) => peak.atSeconds));
  });
});
