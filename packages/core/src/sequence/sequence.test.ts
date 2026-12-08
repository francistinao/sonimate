import { describe, expect, it } from 'vitest';
import { animate } from '../animation/animate.ts';
import { createFrameLoop } from '../frameloop/frame-loop.ts';
import { createManualClock } from '../frameloop/manual-clock.ts';
import { sequence } from './sequence.ts';

const tween = (duration: number) => ({ type: 'tween', duration }) as const;

function setup() {
  const clock = createManualClock(0);
  const loop = createFrameLoop(clock);
  const run = (ms: number) => {
    for (let elapsed = 0; elapsed < ms; elapsed += 10) clock.advance(10);
  };
  return { loop, run };
}

describe('sequence', () => {
  it('places segments after, with, and relative to the previous one', () => {
    const { loop } = setup();
    const a = { x: 0 };
    const controls = sequence(
      [
        [a, { x: 1 }, { transition: tween(0.2) }],
        [a, { x: 2 }, { transition: tween(0.3) }],
        [{ y: 0 }, { y: 1 }, { transition: tween(0.1), at: '<' }],
        'middle',
        [{ y: 0 }, { y: 1 }, { transition: tween(0.1), at: '+0.1' }],
        [{ y: 0 }, { y: 1 }, { transition: tween(0.1), at: '-0.2' }],
        [{ y: 0 }, { y: 1 }, { transition: tween(0.1), at: 'middle' }],
        [{ y: 0 }, { y: 1 }, { transition: tween(0.1), at: 0.05 }],
      ],
      { loop },
    );
    expect(controls.starts.map((start) => Number(start.toFixed(6)))).toEqual([
      0, 0.2, 0.2, 0.6, 0.5, 0.5, 0.05,
    ]);
    controls.stop();
  });

  it('starts each segment at its own time so later ones do not cut earlier ones short', async () => {
    const { loop, run } = setup();
    const target = { x: 0 };
    const controls = sequence(
      [
        [target, { x: 100 }, { transition: tween(0.1) }],
        [target, { x: 0 }, { transition: tween(0.1), at: '+0.05' }],
      ],
      { loop },
    );
    run(120);
    expect(target.x).toBe(100);
    run(150);
    expect(target.x).toBe(0);
    await controls.finished;
  });

  it('stops pending and running segments', () => {
    const { loop, run } = setup();
    const first = { x: 0 };
    const second = { x: 0 };
    const controls = sequence(
      [
        [first, { x: 100 }, { transition: tween(0.2) }],
        [second, { x: 100 }, { transition: tween(0.2) }],
      ],
      { loop },
    );
    run(100);
    controls.stop();
    run(500);
    expect(first.x).toBeGreaterThan(0);
    expect(first.x).toBeLessThan(100);
    expect(second.x).toBe(0);
  });
});

describe('sequence failures', () => {
  it('runs a bad segment once and leaves other animations moving', () => {
    const clock = createManualClock(0);
    const loop = createFrameLoop(clock);
    let failures = 0;
    sequence(
      [
        [{ x: 0 }, { x: 1 }, { transition: tween(0.05) }],
        [{ w: '0px' }, { w: '50%' }, { transition: tween(0.05) }],
      ],
      { loop },
    );
    const other = { y: 0 };
    animate(other, { y: 100 }, { loop, transition: tween(0.1) });
    for (let step = 0; step < 30; step++) {
      try {
        clock.advance(10);
      } catch {
        failures += 1;
      }
    }
    expect(failures).toBe(1);
    expect(other.y).toBe(100);
  });
});
