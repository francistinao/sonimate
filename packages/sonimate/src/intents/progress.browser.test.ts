import { afterEach, describe, expect, it, vi } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import { progress } from './progress.ts';

const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);
const ratio = (element: HTMLElement) =>
  Number(element.style.getPropertyValue('--sonimate-progress'));
const fillScale = (fill: HTMLElement) => getComputedStyle(fill).scale.split(' ');
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

function bar(attributes: Record<string, string>): { element: HTMLElement; fill: HTMLElement } {
  const element = document.createElement('div');
  element.setAttribute('role', 'progressbar');
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  const fill = document.createElement('div');
  fill.dataset.part = 'fill';
  element.append(fill);
  document.body.append(element);
  return { element, fill };
}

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

describe('progress', () => {
  it('follows aria-valuenow', async () => {
    const sounds = recordSounds();
    const { element, fill } = bar({ 'aria-valuenow': '0', 'aria-valuemax': '100' });
    progress(element);
    element.setAttribute('aria-valuenow', '40');
    await sounds.settle(600);
    expect(ratio(element)).toBeCloseTo(0.4, 2);
    const [x, y] = fillScale(fill);
    expect(Number(x)).toBeCloseTo(0.4, 2);
    expect(y).toBe('1');
  });

  it('follows a progress element', async () => {
    const sounds = recordSounds();
    const element = document.createElement('progress');
    element.max = 10;
    element.value = 2;
    document.body.append(element);
    progress(element);
    expect(ratio(element)).toBeCloseTo(0.2, 2);
    element.value = 7;
    await sounds.settle(600);
    expect(ratio(element)).toBeCloseTo(0.7, 2);
  });

  it('clamps and defaults the max', async () => {
    const sounds = recordSounds();
    const open = bar({ 'aria-valuenow': '250' });
    progress(open.element);
    expect(ratio(open.element)).toBe(1);
    const zero = bar({ 'aria-valuenow': '50', 'aria-valuemax': '0' });
    progress(zero.element);
    expect(ratio(zero.element)).toBeCloseTo(0.5, 2);
    const negative = bar({ 'aria-valuenow': '-5', 'aria-valuemax': '100' });
    progress(negative.element);
    expect(ratio(negative.element)).toBe(0);
    await sounds.settle(0);
  });

  it('plays complete once per arrival', async () => {
    const sounds = recordSounds();
    const { element } = bar({ 'aria-valuenow': '50', 'aria-valuemax': '100' });
    progress(element);
    for (const value of ['100', '100', '80', '100']) {
      element.setAttribute('aria-valuenow', value);
      await sounds.settle(20);
    }
    expect(cues(sounds.calls)).toEqual(['complete', 'complete']);
  });

  it('jumps under reduced motion', async () => {
    reduceMotion();
    recordSounds();
    const { element } = bar({ 'aria-valuenow': '0', 'aria-valuemax': '100' });
    progress(element);
    element.setAttribute('aria-valuenow', '60');
    await nextFrame();
    await nextFrame();
    expect(ratio(element)).toBeCloseTo(0.6, 3);
  });

  it('sets the value without motion', async () => {
    recordSounds();
    const { element, fill } = bar({ 'aria-valuenow': '0', 'aria-valuemax': '100' });
    progress(element, { motion: false });
    element.setAttribute('aria-valuenow', '60');
    await nextFrame();
    expect(ratio(element)).toBeCloseTo(0.6, 3);
    expect(Number(fillScale(fill)[0])).toBeCloseTo(0.6, 3);
  });

  it('stops watching once disposed', async () => {
    const sounds = recordSounds();
    const { element } = bar({ 'aria-valuenow': '10', 'aria-valuemax': '100' });
    progress(element).dispose();
    element.setAttribute('aria-valuenow', '100');
    await sounds.settle(100);
    expect(ratio(element)).toBeCloseTo(0.1, 2);
    expect(sounds.calls).toEqual([]);
  });
});
