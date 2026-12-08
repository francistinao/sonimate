import { describe, expect, it } from 'vitest';
import { inertia, projectInertia } from './inertia.ts';

function settle(generator: ReturnType<typeof inertia>) {
  return generator.next(generator.durationSeconds);
}

describe('inertia', () => {
  it('projects the resting point like an iOS scroll view', () => {
    expect(projectInertia(0, 1000)).toBeCloseTo(499, 6);
    expect(projectInertia(50, -1000)).toBeCloseTo(-449, 6);
  });

  it('decays to the projection without bounds', () => {
    const g = inertia({ from: 0, velocity: 1000 });
    expect(g.next(0).velocity).toBeCloseTo(1000, 6);
    expect(settle(g).value).toBeCloseTo(499, 6);
    expect(settle(g).done).toBe(true);
    expect(g.next(0.1).value).toBeGreaterThan(g.next(0.05).value);
  });

  it('stops at a bound and springs with the carried velocity', () => {
    const g = inertia({ from: 0, velocity: 1000, max: 100, bounce: 0.3 });
    expect(settle(g).value).toBe(100);
    expect(g.peaks.length).toBeGreaterThan(0);
    let crossing = 0;
    while (g.next(crossing).value < 100) crossing += 0.0005;
    const before = g.next(crossing - 0.001).velocity;
    const after = g.next(crossing).velocity;
    expect(Math.abs(after - before)).toBeLessThan(0.05 * Math.abs(before));
  });

  it('settles on the snap point nearest the projection', () => {
    const g = inertia({ from: 0, velocity: 1000, snapTo: [0, 200, 400] });
    expect(settle(g).value).toBe(400);
    expect(g.next(0).velocity).toBeCloseTo(1000, 6);
  });

  it('springs back when released beyond a bound', () => {
    const g = inertia({ from: -40, velocity: 0, min: 0 });
    expect(settle(g).value).toBe(0);
  });
});
