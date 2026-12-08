import { describe, expect, it } from 'vitest';
import { type MotionRetimeEvent, motionEvents } from '../events/motion-events.ts';
import { createFrameLoop } from '../frameloop/frame-loop.ts';
import { createManualClock } from '../frameloop/manual-clock.ts';
import { animate } from './animate.ts';

describe('retime events', () => {
  it('reports pause, play, speed and seek with the new timing', () => {
    const clock = createManualClock(1000);
    const loop = createFrameLoop(clock);
    const seen: MotionRetimeEvent[] = [];
    const off = motionEvents().on('retime', (event) => seen.push(event));
    const controls = animate({ x: 0 }, { x: 100 }, { loop, transition: 'smooth' });
    clock.advance(100);
    controls.pause();
    controls.play();
    controls.speed = 2;
    controls.timeMs = 50;
    off();
    expect(seen.map(({ paused, speed, timeMs }) => ({ paused, speed, timeMs }))).toEqual([
      { paused: true, speed: 1, timeMs: 100 },
      { paused: false, speed: 1, timeMs: 100 },
      { paused: false, speed: 2, timeMs: 100 },
      { paused: false, speed: 2, timeMs: 50 },
    ]);
    expect(seen.every((event) => event.id === controls.id && event.atMs === 1100)).toBe(true);
  });

  it('reports time before zero while an animation is still in its delay', () => {
    const clock = createManualClock(1000);
    const loop = createFrameLoop(clock);
    const seen: MotionRetimeEvent[] = [];
    const off = motionEvents().on('retime', (event) => seen.push(event));
    const controls = animate({ x: 0 }, { x: 100 }, { loop, transition: 'smooth', delay: 0.3 });
    clock.advance(100);
    controls.speed = 1;
    off();
    expect(seen.map((event) => event.timeMs)).toEqual([-200]);
  });
});
