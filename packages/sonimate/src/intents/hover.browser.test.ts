import { afterEach, describe, expect, it, vi } from 'vitest';
import { quick, recordSounds } from '../../test/record-sounds.ts';
import { attachIntent } from './attach-intent.ts';
import { hover } from './hover.ts';

const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);

function card(): HTMLDivElement {
  const element = document.createElement('div');
  element.style.width = '100px';
  element.style.height = '100px';
  document.body.append(element);
  return element;
}

const pointer = (element: Element, type: string, init: PointerEventInit = {}) =>
  element.dispatchEvent(new PointerEvent(type, { pointerType: 'mouse', ...init }));

const angleOf = (rotate: string) => Number(rotate.match(/(-?[\d.]+)deg$/)?.[1] ?? 0);

function reduceMotion() {
  vi.spyOn(globalThis, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query.includes('reduce'),
        media: query,
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('hover', () => {
  it('lifts on mouse enter and settles back on leave', async () => {
    const sounds = recordSounds();
    const element = card();
    hover(element, { transition: quick });
    pointer(element, 'pointerenter');
    await sounds.settle(400);
    expect(element.style.scale).toBe('1.02');
    expect(element.style.translate).toBe('0px -2px');
    pointer(element, 'pointerleave');
    await sounds.settle(400);
    expect(element.style.scale).toMatch(/^(1|)$/);
    expect(element.style.translate).toMatch(/^(0px 0px|0px|)$/);
  });

  it('ignores touch', async () => {
    const sounds = recordSounds();
    const element = card();
    hover(element, { transition: quick });
    pointer(element, 'pointerenter', { pointerType: 'touch' });
    await sounds.settle(100);
    expect(element.style.scale).toBe('');
  });

  it('stays silent unless sound is on', async () => {
    const sounds = recordSounds();
    const element = card();
    hover(element, { transition: quick });
    pointer(element, 'pointerenter');
    await sounds.settle(50);
    expect(sounds.calls).toEqual([]);
  });

  it('plays hover when sound is true', async () => {
    const sounds = recordSounds();
    const element = card();
    hover(element, { transition: quick, sound: true });
    pointer(element, 'pointerenter');
    await sounds.settle(50);
    expect(cues(sounds.calls)).toEqual(['hover']);
  });

  it('presses from the lifted state and returns to it', async () => {
    const sounds = recordSounds();
    const element = card();
    attachIntent(['press', 'hover'], element);
    pointer(element, 'pointerenter');
    pointer(element, 'pointerdown');
    await sounds.settle(250);
    expect(Number(getComputedStyle(element).scale)).toBeCloseTo(1.02 * 0.97, 2);
    pointer(element, 'pointerup');
    await sounds.settle(500);
    expect(Number(getComputedStyle(element).scale)).toBeCloseTo(1.02, 2);
  });

  it('ends at rest when the pointer leaves while pressed', async () => {
    const sounds = recordSounds();
    const element = card();
    attachIntent(['press', 'hover'], element);
    pointer(element, 'pointerenter');
    pointer(element, 'pointerdown');
    pointer(element, 'pointerleave');
    await sounds.settle(500);
    expect(getComputedStyle(element).scale).toMatch(/^(1|none)$/);
  });

  it('leans toward the pointer with tilt', async () => {
    const sounds = recordSounds();
    const element = card();
    hover(element, { transition: quick, tilt: 8 });
    const box = element.getBoundingClientRect();
    pointer(element, 'pointerenter');
    pointer(element, 'pointermove', { clientX: box.right - 1, clientY: box.top + 1 });
    expect(element.style.rotate).toMatch(/^-?[\d.]+ -?[\d.]+ 0 -?[\d.]+deg$/);
    expect(Math.abs(angleOf(element.style.rotate))).toBeGreaterThan(0);
    expect(Math.abs(angleOf(element.style.rotate))).toBeLessThanOrEqual(8);
    pointer(element, 'pointerleave');
    await sounds.settle(500);
    expect(angleOf(element.style.rotate)).toBe(0);
  });

  it('does nothing under reduced motion', async () => {
    reduceMotion();
    const sounds = recordSounds();
    const element = card();
    hover(element, { transition: quick, tilt: 8, sound: true });
    pointer(element, 'pointerenter');
    pointer(element, 'pointermove', { clientX: 1, clientY: 1 });
    await sounds.settle(100);
    expect(element.style.scale).toBe('');
    expect(element.style.rotate).toBe('');
    expect(sounds.calls).toEqual([]);
  });

  it('stops listening once disposed', async () => {
    const sounds = recordSounds();
    const element = card();
    hover(element, { transition: quick }).dispose();
    pointer(element, 'pointerenter');
    await sounds.settle(100);
    expect(element.style.scale).toBe('');
  });
});
