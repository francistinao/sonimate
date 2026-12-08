import { afterEach, describe, expect, it } from 'vitest';
import { type MotionStartEvent, motionEvents } from '../../events/motion-events.ts';
import { createFrameLoop } from '../../frameloop/frame-loop.ts';
import { createManualClock } from '../../frameloop/manual-clock.ts';
import { resolveTarget } from '../../targets/registry.ts';
import { animate } from '../animate.ts';
import { selectDriver } from './select-driver.ts';

function box(): HTMLDivElement {
  const div = document.createElement('div');
  div.style.width = '10px';
  div.style.height = '10px';
  document.body.append(div);
  return div;
}

const scaleOf = (element: Element) => Number.parseFloat(getComputedStyle(element).scale);

const offs: (() => void)[] = [];
afterEach(() => {
  for (const off of offs.splice(0)) off();
  document.body.replaceChildren();
});

describe('WAAPI driver', () => {
  it('matches the frame driver at the same moments', () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    const compositor = box();
    const framed = box();
    compositor.style.scale = '0.5';
    framed.style.scale = '0.5';
    animate(compositor, { scale: 1 }, { transition: 'bouncy', loop });
    animate(framed, { scale: 1 }, { transition: 'bouncy', loop, onUpdate: () => {} });
    const [waapi] = compositor.getAnimations();
    expect(waapi).toBeDefined();
    expect(framed.getAnimations()).toHaveLength(0);
    waapi?.pause();
    let elapsed = 0;
    for (const at of [0, 100, 200, 400]) {
      if (waapi) waapi.currentTime = at;
      while (elapsed < at) {
        clock.advance(4);
        elapsed += 4;
      }
      if (at === 0) clock.advance(0);
      expect(Math.abs(scaleOf(compositor) - scaleOf(framed))).toBeLessThan(0.01);
    }
  });

  it('hands the generator value, not computed style, to an interrupting animation', () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    const starts: MotionStartEvent[] = [];
    offs.push(motionEvents().on('start', (event) => starts.push(event)));
    const element = box();
    element.style.scale = '0.5';
    animate(element, { scale: 1 }, { transition: 'bouncy', loop });
    for (let t = 0; t < 152; t += 8) clock.advance(8);
    const first = starts[0]?.generators.get('scale')?.[0];
    const at = loop.now() / 1000;
    animate(element, { scale: 0.2 }, { transition: 'snappy', loop });
    const second = starts[1]?.generators.get('scale')?.[0];
    expect(second?.next(0).value).toBeCloseTo(first?.next(at).value ?? Number.NaN, 6);
    expect(second?.next(0).velocity).toBeCloseTo(first?.next(at).velocity ?? Number.NaN, 6);
  });

  it('commits the final value and removes its animation when it settles', () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    const element = box();
    element.style.opacity = '0';
    animate(element, { opacity: 1 }, { transition: 'snappy', loop });
    for (let t = 0; t < 2000; t += 8) clock.advance(8);
    expect(element.style.opacity).toBe('1');
    expect(element.getAnimations()).toHaveLength(0);
  });

  it('chooses the frame driver for layout properties and update callbacks', () => {
    const target = resolveTarget(box());
    expect(selectDriver(target, ['width'], {})).toBe('frame');
    expect(selectDriver(target, ['scale', 'opacity'], {})).toBe('waapi');
    expect(selectDriver(target, ['scale'], { onUpdate: () => {} })).toBe('frame');
  });

  it('plays keyframes that return to their start on the compositor', () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    const div = box();
    animate(div, { opacity: [0, 1, 0] }, { loop, transition: { type: 'tween', duration: 1 } });
    const [animation] = div.getAnimations();
    if (!animation) throw new Error('no compositor animation');
    animation.pause();
    animation.currentTime = 500;
    expect(Number(getComputedStyle(div).opacity)).toBeGreaterThan(0.9);
  });

  it('gives a key back when a newer animation takes it over', async () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    const div = box();
    animate(div, { opacity: 0.5, scale: 2 }, { loop, transition: { type: 'spring', duration: 2 } });
    clock.advance(16);
    const newer = animate(div, { scale: 0.5 }, { loop, onUpdate: () => {} });
    for (let ms = 0; ms < 1500; ms += 16) clock.advance(16);
    await newer.finished;
    expect(getComputedStyle(div).scale).toBe('0.5');
  });

  it('stays finished when paused or seeked afterwards', async () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    const div = box();
    div.style.opacity = '0';
    const controls = animate(div, { opacity: 1 }, { loop });
    for (let ms = 0; ms < 1500; ms += 16) clock.advance(16);
    await controls.finished;
    controls.pause();
    controls.timeMs = 0;
    controls.play();
    expect(div.getAnimations()).toHaveLength(0);
    expect(getComputedStyle(div).opacity).toBe('1');
  });

  it('holds the first keyframe during a delay on both drivers', () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    const compositor = box();
    const framed = box();
    compositor.style.opacity = '1';
    framed.style.opacity = '1';
    animate(compositor, { opacity: [0.2, 1] }, { loop, delay: 1 });
    animate(framed, { opacity: [0.2, 1] }, { loop, delay: 1, onUpdate: () => {} });
    clock.advance(16);
    expect(getComputedStyle(compositor).opacity).toBe('0.2');
    expect(framed.style.opacity).toBe('0.2');
  });
});
