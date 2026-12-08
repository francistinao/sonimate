import { afterEach, describe, expect, it } from 'vitest';
import {
  type MotionEndEvent,
  type MotionStartEvent,
  motionEvents,
} from '../events/motion-events.ts';
import { createFrameLoop } from '../frameloop/frame-loop.ts';
import { createManualClock, type ManualClock } from '../frameloop/manual-clock.ts';
import { spring } from '../generators/spring.ts';
import { springPresets } from '../generators/spring-presets.ts';
import { motionValue } from '../value/motion-value.ts';
import { animate } from './animate.ts';
import type { Transition } from './types.ts';

const frameMs = 8;

function setup() {
  const clock = createManualClock();
  const loop = createFrameLoop(clock);
  const starts: MotionStartEvent[] = [];
  const settles: MotionEndEvent[] = [];
  const interrupts: MotionEndEvent[] = [];
  const offs = [
    motionEvents().on('start', (event) => starts.push(event)),
    motionEvents().on('settle', (event) => settles.push(event)),
    motionEvents().on('interrupt', (event) => interrupts.push(event)),
  ];
  cleanups.push(() => {
    for (const off of offs) off();
  });
  return { clock, loop, starts, settles, interrupts };
}

function run(clock: ManualClock, ms: number, each?: () => void) {
  for (let t = 0; t < ms; t += frameMs) {
    clock.advance(frameMs);
    each?.();
  }
}

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

describe('animate', () => {
  it('reaches the target and resolves finished', async () => {
    const { clock, loop } = setup();
    const state = { x: 0 };
    const controls = animate(state, { x: 100 }, { transition: 'snappy', loop });
    let finished = false;
    void controls.finished.then(() => {
      finished = true;
    });
    run(clock, 2000);
    await Promise.resolve();
    expect(state.x).toBe(100);
    expect(finished).toBe(true);
    expect(loop.idle).toBe(true);
  });

  it('carries value and velocity into a retarget', () => {
    const { clock, loop } = setup();
    const state = { x: 0 };
    const values: number[] = [];
    animate(state, { x: 100 }, { transition: 'snappy', loop });
    run(clock, 80, () => values.push(state.x));
    animate(state, { x: -100 }, { transition: 'snappy', loop });
    run(clock, 40, () => values.push(state.x));
    const switchIndex = 10;
    const stepBefore = Math.abs((values[switchIndex - 1] ?? 0) - (values[switchIndex - 2] ?? 0));
    const stepAcross = Math.abs((values[switchIndex] ?? 0) - (values[switchIndex - 1] ?? 0));
    expect(stepAcross).toBeLessThan(stepBefore * 2);
  });

  it('survives five retargets inside one frame without jumping', () => {
    const { clock, loop, starts, settles, interrupts } = setup();
    const state = { x: 0 };
    animate(state, { x: 100 }, { loop });
    run(clock, 80);
    const before = state.x;
    for (const to of [10, 20, 30, 40, 50]) animate(state, { x: to }, { loop });
    clock.advance(frameMs);
    expect(Math.abs(state.x - before)).toBeLessThan(10);
    run(clock, 2000);
    expect(starts).toHaveLength(6);
    expect(interrupts).toHaveLength(5);
    expect(settles).toHaveLength(1);
    expect(state.x).toBe(50);
  });

  it('stops in place or cancels back to the start, resolving finished either way', async () => {
    const { clock, loop } = setup();
    const kept = { x: 0 };
    const stopped = animate(kept, { x: 100 }, { loop });
    run(clock, 80);
    const midway = kept.x;
    stopped.stop();
    run(clock, 80);
    expect(kept.x).toBe(midway);

    const restored = { x: 0 };
    const cancelled = animate(restored, { x: 100 }, { loop });
    run(clock, 80);
    cancelled.cancel();
    expect(restored.x).toBe(0);
    await expect(Promise.all([stopped.finished, cancelled.finished])).resolves.toBeDefined();
    clock.advance(frameMs);
    expect(loop.idle).toBe(true);
  });

  it('announces the predicted timeline on start', () => {
    const { loop, starts } = setup();
    animate({ x: 0 }, { x: 100 }, { transition: 'bouncy', loop });
    const event = starts[0];
    expect(event?.durationSeconds).toBeCloseTo(
      spring({ from: 0, to: 100, ...springPresets.bouncy }).durationSeconds,
      6,
    );
    expect(event?.peaks.length).toBeGreaterThan(0);
    expect(event?.keys).toEqual(['x']);
    expect(event?.generators.get('x')).toHaveLength(1);
  });

  it('runs keyframe arrays from their first value', () => {
    const { clock, loop, starts } = setup();
    const state = { x: 500 };
    animate(state, { x: [0, 50, 100] }, { transition: 'snappy', loop });
    clock.advance(frameMs);
    expect(state.x).toBeLessThan(10);
    run(clock, 2000);
    expect(state.x).toBe(100);
    expect(starts[0]?.durationSeconds).toBeCloseTo(
      spring({ from: 0, to: 100, ...springPresets.snappy }).durationSeconds,
      6,
    );
  });

  it('animates strings with units and colours', () => {
    const { clock, loop } = setup();
    const state = { width: '0px', color: '#000000' };
    animate(state, { width: '200px', color: '#ffffff' }, { loop });
    run(clock, 100);
    expect(state.width).toMatch(/^\d+(\.\d+)?px$/);
    expect(state.color).toMatch(/^rgb\(\d+ \d+ \d+ \/ 1\)$/);
    run(clock, 2000);
    expect(state.width).toBe('200px');
    expect(state.color).toBe('rgb(255 255 255 / 1)');
  });

  it('retargets multi-value properties mid-flight', () => {
    const { clock, loop } = setup();
    const state = { translate: '0px 0px' };
    animate(state, { translate: '100px 50px' }, { loop });
    run(clock, 80);
    expect(() => animate(state, { translate: '0px 0px' }, { loop })).not.toThrow();
    run(clock, 2000);
    expect(state.translate).toBe('0px 0px');
  });

  it('refuses values whose units differ', () => {
    const { loop } = setup();
    expect(() => animate({ width: '10px' }, { width: '2rem' }, { loop })).toThrow(TypeError);
  });

  it('waits for its delay', () => {
    const { clock, loop } = setup();
    const state = { x: 0 };
    animate(state, { x: 100 }, { loop, delay: 0.1 });
    run(clock, 80);
    expect(state.x).toBe(0);
    run(clock, 80);
    expect(state.x).toBeGreaterThan(0);
  });

  it('pads a shorter current value and keeps units through unitless zeros', () => {
    const { clock, loop } = setup();
    const linear: Transition = { type: 'tween', duration: 1, ease: (p) => p };
    const padded = { translate: '10px' };
    animate(padded, { translate: '0px 20px' }, { loop, transition: linear });
    const mixed = { translate: '-50% 16px' };
    animate(mixed, { translate: '-50% 0' }, { loop, transition: linear });
    run(clock, 504);
    expect(padded.translate).toMatch(/^\d+(\.\d+)?px \d+(\.\d+)?px$/);
    expect(mixed.translate).toMatch(/^-50% \d+(\.\d+)?px$/);
  });

  it('plays keyframes that return to where they started', () => {
    const { clock, loop } = setup();
    const state = { x: 0 };
    const seen: number[] = [];
    animate(state, { x: [0, 1, 0] }, { loop });
    run(clock, 2000, () => seen.push(state.x));
    expect(Math.max(...seen)).toBeGreaterThan(0.9);
    expect(state.x).toBe(0);
  });

  it('pads a two-value scale from a uniform one', () => {
    const { clock, loop } = setup();
    const state = { scale: '1' };
    animate(state, { scale: '1.2 0.8' }, { loop });
    run(clock, 16);
    const [, y = 0] = state.scale.split(' ').map(Number);
    expect(y).toBeGreaterThan(0.8);
  });

  it('rejects keyframes whose units conflict even when the last one is a bare zero', () => {
    const { loop } = setup();
    expect(() => animate({ width: '0px' }, { width: ['10px', '2rem', '0'] }, { loop })).toThrow(
      TypeError,
    );
  });

  it('tells a motion value it settled only when it really settles', () => {
    const { clock, loop } = setup();
    const x = motionValue(0);
    const events: string[] = [];
    x.on('settle', () => events.push('settle'));
    animate(x, { value: 100 }, { loop });
    run(clock, 16);
    animate(x, { value: 200 }, { loop });
    run(clock, 16);
    expect(events).toEqual([]);
    run(clock, 3000);
    expect(events).toEqual(['settle']);
  });
});
