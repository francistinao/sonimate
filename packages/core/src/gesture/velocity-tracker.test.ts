import { describe, expect, it } from 'vitest';
import { createVelocityTracker } from './velocity-tracker.ts';

describe('createVelocityTracker', () => {
  it('measures pixels per second over recent samples', () => {
    const tracker = createVelocityTracker();
    tracker.add(0, 0, 1000);
    tracker.add(10, -5, 1050);
    tracker.add(20, -10, 1100);
    expect(tracker.velocity()).toEqual({ x: 200, y: -100 });
  });

  it('ignores samples older than 100 ms', () => {
    const tracker = createVelocityTracker();
    tracker.add(0, 0, 0);
    tracker.add(500, 0, 50);
    tracker.add(500, 0, 400);
    tracker.add(510, 0, 450);
    expect(tracker.velocity()).toEqual({ x: 200, y: 0 });
  });

  it('reports zero when the pointer rested', () => {
    const tracker = createVelocityTracker();
    tracker.add(0, 0, 0);
    tracker.add(80, 0, 40);
    tracker.add(80, 0, 400);
    expect(tracker.velocity()).toEqual({ x: 0, y: 0 });
  });
});
