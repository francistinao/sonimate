import { describe, expect, it } from 'vitest';
import { motionEvents } from '../events/motion-events.ts';
import { createFrameLoop } from '../frameloop/frame-loop.ts';
import { createManualClock } from '../frameloop/manual-clock.ts';
import { animate } from './animate.ts';

const setup = () => {
  const clock = createManualClock();
  const loop = createFrameLoop(clock);
  const div = document.createElement('div');
  document.body.append(div);
  return { clock, loop, div };
};

const startDurations = () => {
  const durations = new Map<number, number>();
  const off = motionEvents().on('start', (event) => {
    durations.set(event.id, event.durationSeconds);
  });
  return { durations, off };
};

describe('reduced motion', () => {
  it('jumps movement to its final value on the first frame and settles', async () => {
    const { clock, loop, div } = setup();
    const { durations, off } = startDurations();
    const controls = animate(div, { scale: 2 }, { loop, reducedMotion: 'always' });
    clock.advance(16);
    expect(getComputedStyle(div).scale).toBe('2');
    await expect(controls.finished).resolves.toBeUndefined();
    expect(durations.get(controls.id)).toBe(0);
    off();
    div.remove();
  });

  it('jumps movement while opacity still fades on the compositor', () => {
    const { clock, loop, div } = setup();
    div.style.opacity = '0';
    animate(div, { scale: 2, opacity: 1 }, { loop, reducedMotion: 'always' });
    clock.advance(16);
    expect(getComputedStyle(div).scale).toBe('2');
    div.remove();
  });

  it('crossfades opacity over 150 ms', async () => {
    const { clock, loop, div } = setup();
    div.style.opacity = '0';
    const { durations, off } = startDurations();
    const controls = animate(
      div,
      { opacity: 1 },
      { loop, reducedMotion: 'always', onUpdate: () => {} },
    );
    for (let ms = 0; ms < 80; ms += 16) clock.advance(16);
    const midway = Number(div.style.opacity);
    expect(midway).toBeGreaterThan(0);
    expect(midway).toBeLessThan(1);
    for (let ms = 80; ms < 176; ms += 16) clock.advance(16);
    expect(div.style.opacity).toBe('1');
    await expect(controls.finished).resolves.toBeUndefined();
    expect(durations.get(controls.id)).toBeCloseTo(0.15);
    off();
    div.remove();
  });

  it('cancels a reduced animation back to where it started', () => {
    const { clock, loop, div } = setup();
    div.style.scale = '1';
    const controls = animate(
      div,
      { scale: 2 },
      { loop, reducedMotion: 'always', onUpdate: () => {} },
    );
    controls.cancel();
    clock.advance(16);
    expect(div.style.scale).toBe('1');
    div.remove();
  });

  it('animates normally when set to never', () => {
    const { clock, loop, div } = setup();
    animate(div, { scale: 2 }, { loop, reducedMotion: 'never', onUpdate: () => {} });
    clock.advance(16);
    const scale = Number(div.style.scale);
    expect(scale).toBeGreaterThan(1);
    expect(scale).toBeLessThan(2);
    div.remove();
  });
});
