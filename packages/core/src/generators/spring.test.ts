import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { type SpringOptions, spring, springPhysics } from './spring.ts';
import { springPresets } from './spring-presets.ts';

function lastUnsettledTime(options: SpringOptions, restDelta: number, restSpeed: number): number {
  const s = spring(options);
  let last = 0;
  for (let t = 0; t < s.durationSeconds; t += 0.001) {
    const { value, velocity } = s.next(t);
    if (Math.abs(value - options.to) >= restDelta || Math.abs(velocity) >= restSpeed) last = t;
  }
  return last;
}

describe('spring', () => {
  it('maps duration and bounce like SwiftUI', () => {
    const { stiffness, damping, mass } = springPhysics(0.5, 0.3);
    expect(stiffness).toBeCloseTo(157.91, 1);
    expect(damping).toBeCloseTo(17.59, 1);
    expect(mass).toBe(1);
  });

  it('maps negative bounce to an overdamped ratio', () => {
    const { stiffness, damping } = springPhysics(0.5, -0.5);
    expect(damping).toBeCloseTo(2 * 2 * Math.sqrt(stiffness), 5);
  });

  it('starts at from with the given velocity and ends at to', () => {
    const s = spring({ from: 0, to: 100, velocity: 400 });
    const start = s.next(0);
    expect(start.value).toBe(0);
    expect(start.velocity).toBeCloseTo(400, 6);
    expect(start.done).toBe(false);
    expect(s.next(s.durationSeconds)).toEqual({ value: 100, velocity: 0, done: true });
  });

  it('overshoots only when bouncy', () => {
    const bouncy = spring({ from: 0, to: 1, ...springPresets.bouncy });
    const smooth = spring({ from: 0, to: 1, ...springPresets.smooth });
    expect(bouncy.peaks.length).toBeGreaterThan(0);
    expect(bouncy.next(bouncy.peaks[0]?.atSeconds ?? 0).value).toBeGreaterThan(1);
    expect(smooth.peaks).toEqual([]);
    const samples = Array.from({ length: 200 }, (_, i) => smooth.next(i / 200).value);
    expect(Math.max(...samples)).toBeLessThanOrEqual(1.0001);
  });

  it('reports impact speeds that shrink peak by peak', () => {
    const bouncy = spring({ from: 0, to: 1, ...springPresets.bouncy });
    const speeds = bouncy.peaks.map((peak) => peak.speed);
    expect(speeds.length).toBeGreaterThan(1);
    for (let i = 1; i < speeds.length; i++) {
      expect(speeds[i]).toBeLessThan(speeds[i - 1] ?? Number.POSITIVE_INFINITY);
    }
  });

  it('predicts its settle time within one 120 Hz frame of the brute-force rest time', () => {
    const options = { from: 0, to: 1, ...springPresets.snappy };
    const settle = lastUnsettledTime(options, 0.001, 0.01);
    expect(Math.abs(settle - spring(options).durationSeconds)).toBeLessThan(1 / 120);
  });

  it('uses stiffness and damping when no duration or bounce is given', () => {
    const physical = spring({ from: 0, to: 1, stiffness: 157.91, damping: 17.59 });
    const mapped = spring({ from: 0, to: 1, duration: 0.5, bounce: 0.3 });
    expect(physical.next(0.1).value).toBeCloseTo(mapped.next(0.1).value, 3);
  });

  it('always settles on target', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.1, max: 2, noNaN: true }),
        fc.double({ min: -0.9, max: 0.9, noNaN: true }),
        fc.double({ min: -2000, max: 2000, noNaN: true }),
        (duration, bounce, velocity) => {
          const s = spring({ from: 0, to: 300, duration, bounce, velocity });
          const end = s.next(s.durationSeconds);
          return end.done && end.value === 300 && Number.isFinite(s.durationSeconds);
        },
      ),
    );
  });
});
