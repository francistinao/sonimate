import { afterEach, describe, expect, it, vi } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import { swipe as attachSwipe, type SwipeOptions } from './swipe.ts';
import type { IntentControls } from './types.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function card(): HTMLElement {
  const element = document.createElement('div');
  element.style.cssText = 'width:80px;height:40px;background:#ccc';
  document.body.append(element);
  return element;
}

const pointer = (target: EventTarget, type: string, x: number) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      pointerId: 1,
      isPrimary: true,
      clientX: x,
      clientY: 0,
    }),
  );

async function gesture(
  element: HTMLElement,
  points: readonly number[],
  { hold = 150, step = 16 } = {},
) {
  pointer(element, 'pointerdown', points[0] ?? 0);
  for (const x of points.slice(1)) {
    await wait(step);
    pointer(element, 'pointermove', x);
  }
  await wait(hold);
  pointer(element, 'pointerup', points.at(-1) ?? 0);
}

const offsetX = (element: HTMLElement) => Number.parseFloat(element.style.translate || '0');

const attached: IntentControls[] = [];
const swipe = (element: HTMLElement, options?: SwipeOptions) => {
  const controls = attachSwipe(element, options);
  attached.push(controls);
  return controls;
};

afterEach(() => {
  for (const controls of attached.splice(0)) controls.dispose();
  document.body.replaceChildren();
});

describe('swipe intent', () => {
  it('past the threshold it flies off, plays swipe with travel and calls onSwipe', async () => {
    const sounds = recordSounds();
    const onSwipe = vi.fn();
    const element = card();
    swipe(element, { onSwipe });
    await gesture(element, [0, 20, 40, 50]);
    await wait(400);
    expect(onSwipe).toHaveBeenCalledWith('right');
    expect(sounds.calls.find((call) => call.cue === 'swipe')?.travel).toBe('right');
    expect(offsetX(element)).toBeCloseTo(96, 0);
    expect(element.style.opacity).toBe('0');
  });

  it('a short fast flick also dismisses', async () => {
    const sounds = recordSounds();
    const onSwipe = vi.fn();
    const element = card();
    swipe(element, { onSwipe });
    await gesture(element, [0, -10, -20, -30], { hold: 0, step: 5 });
    await wait(400);
    expect(onSwipe).toHaveBeenCalledWith('left');
    expect(sounds.heard()).toContain('swipe');
  });

  it('below the threshold it springs back and plays release', async () => {
    const sounds = recordSounds();
    const onSwipe = vi.fn();
    const element = card();
    swipe(element, { onSwipe });
    await gesture(element, [0, 10, 20]);
    await wait(800);
    expect(onSwipe).not.toHaveBeenCalled();
    expect(sounds.heard()).toContain('release');
    expect(sounds.heard()).not.toContain('swipe');
    expect(Math.abs(offsetX(element))).toBeLessThan(0.5);
  });

  it('a disallowed direction resists and never dismisses', async () => {
    const sounds = recordSounds();
    const onSwipe = vi.fn();
    const element = card();
    swipe(element, { directions: ['left'], onSwipe });
    pointer(element, 'pointerdown', 0);
    await wait(16);
    pointer(element, 'pointermove', 60);
    expect(offsetX(element)).toBeLessThan(40);
    await wait(150);
    pointer(element, 'pointerup', 60);
    await wait(900);
    expect(onSwipe).not.toHaveBeenCalled();
    expect(sounds.heard()).not.toContain('swipe');
    expect(Math.abs(offsetX(element))).toBeLessThan(0.5);
  });

  it('reveal stops open with a detent, then a second swipe dismisses', async () => {
    const sounds = recordSounds();
    const onSwipe = vi.fn();
    const element = card();
    swipe(element, { reveal: 40, onSwipe });
    await gesture(element, [0, 20, 40, 50]);
    await wait(800);
    expect(offsetX(element)).toBeCloseTo(40, 0);
    expect(sounds.heard()).toContain('detent');
    expect(onSwipe).not.toHaveBeenCalled();
    await gesture(element, [100, 120, 140, 150]);
    await wait(400);
    expect(onSwipe).toHaveBeenCalledWith('right');
  });

  it('dispatches sonimate:swipe', async () => {
    recordSounds();
    const element = card();
    const directions: string[] = [];
    element.addEventListener('sonimate:swipe', (event) => {
      directions.push((event as CustomEvent<{ direction: string }>).detail.direction);
    });
    swipe(element);
    await gesture(element, [0, -20, -40, -50]);
    await wait(400);
    expect(directions).toEqual(['left']);
  });

  it('axis x leaves vertical panning to the browser', () => {
    const element = card();
    swipe(element, { axis: 'x' });
    expect(element.style.touchAction).toBe('pan-y');
  });

  it('dispose restores inline styles and removes listeners', async () => {
    const sounds = recordSounds();
    const element = card();
    const controls = swipe(element);
    await gesture(element, [0, 20, 40, 50]);
    await wait(400);
    controls.dispose();
    expect(element.style.translate).toBe('');
    expect(element.style.opacity).toBe('');
    expect(element.style.touchAction).toBe('');
    const heard = sounds.heard().length;
    await gesture(element, [0, 20, 40, 50]);
    await wait(400);
    expect(sounds.heard()).toHaveLength(heard);
    expect(element.style.translate).toBe('');
  });
  it('a revealed row closes when dragged back past half the reveal', async () => {
    recordSounds();
    const element = card();
    element.style.width = '300px';
    swipe(element, { reveal: 72 });
    await gesture(element, [0, 60, 120, 150]);
    await wait(800);
    expect(offsetX(element)).toBeCloseTo(72, 0);
    await gesture(element, [200, 180, 160]);
    await wait(800);
    expect(Math.abs(offsetX(element))).toBeLessThan(0.5);
  });

  it('grabbing a card during its fly-off brings back its opacity', async () => {
    recordSounds();
    const element = card();
    swipe(element);
    await gesture(element, [0, 20, 40, 50]);
    await wait(60);
    await gesture(element, [100, 70, 40]);
    await wait(800);
    expect(element.style.opacity).toBe('');
    expect(Math.abs(offsetX(element))).toBeLessThan(0.5);
  });
  it('a reveal row opens once dragged past half the reveal', async () => {
    const sounds = recordSounds();
    const element = card();
    element.style.width = '300px';
    swipe(element, { directions: ['left'], reveal: 72 });
    await gesture(element, [200, 180, 160, 150]);
    await wait(800);
    expect(offsetX(element)).toBeCloseTo(-72, 0);
    expect(sounds.heard()).toContain('detent');
  });
  it('sonimate:swipe bubbles so a list can listen once', async () => {
    recordSounds();
    const element = card();
    const heardBy: string[] = [];
    document.body.addEventListener('sonimate:swipe', () => heardBy.push('body'));
    swipe(element);
    await gesture(element, [0, 20, 40, 50]);
    await wait(400);
    expect(heardBy).toEqual(['body']);
  });
});
