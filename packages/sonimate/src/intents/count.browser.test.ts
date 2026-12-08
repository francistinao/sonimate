import { afterEach, describe, expect, it, vi } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import { count } from './count.ts';

const whole = { maximumFractionDigits: 0 };
const numberIn = (element: HTMLElement) =>
  Number((element.textContent ?? '').replace(/[^\d.]/g, ''));
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

function label(text = '0'): HTMLSpanElement {
  const element = document.createElement('span');
  element.textContent = text;
  document.body.append(element);
  return element;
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

describe('count', () => {
  it('counts from the old value to the new one', async () => {
    const sounds = recordSounds();
    const element = label();
    const done = count(element, { format: whole }).set(1200);
    await sounds.settle(300);
    expect(numberIn(element)).toBeGreaterThan(0);
    expect(numberIn(element)).toBeLessThan(1200);
    await done;
    await sounds.settle(100);
    expect(element.textContent).toBe(new Intl.NumberFormat(undefined, whole).format(1200));
  });

  it('follows data-value', async () => {
    const sounds = recordSounds();
    const element = label();
    count(element, { format: whole, duration: 0.2 });
    element.dataset.value = '75';
    await sounds.settle(400);
    expect(element.textContent).toBe('75');
  });

  it('counts from its text to data-value when attached', async () => {
    const sounds = recordSounds();
    const element = label();
    element.dataset.value = '75';
    count(element, { format: whole, duration: 0.2 });
    await sounds.settle(400);
    expect(element.textContent).toBe('75');
  });

  it('leaves text that already shows data-value alone', async () => {
    const sounds = recordSounds();
    const element = label(new Intl.NumberFormat(undefined, whole).format(1280));
    element.dataset.value = '1280';
    count(element, { format: whole, duration: 0.2 });
    await sounds.settle(300);
    expect(sounds.calls).toEqual([]);
  });

  it('thins its ticks', async () => {
    const sounds = recordSounds();
    const element = label();
    await count(element, { format: whole }).set(1200);
    const ticks = sounds.calls.filter((call) => call.cue === 'count');
    expect(ticks.length).toBeGreaterThanOrEqual(3);
    expect(ticks.length).toBeLessThanOrEqual(14);
  });

  it('ignores non-numeric values', async () => {
    const sounds = recordSounds();
    const element = label('5');
    const controls = count(element, { format: whole });
    element.dataset.value = 'abc';
    await controls.set(Number.NaN);
    await sounds.settle(200);
    expect(element.textContent).toBe('5');
    expect(sounds.calls).toEqual([]);
  });

  it('sets the final text under reduced motion', async () => {
    reduceMotion();
    recordSounds();
    const element = label();
    void count(element, { format: whole }).set(40);
    await nextFrame();
    await nextFrame();
    expect(element.textContent).toBe('40');
  });

  it('stops counting once disposed', async () => {
    const sounds = recordSounds();
    const element = label();
    const controls = count(element, { format: whole, duration: 0.4 });
    void controls.set(1000);
    await sounds.settle(80);
    controls.dispose();
    const stopped = element.textContent;
    const ticks = sounds.calls.length;
    await sounds.settle(500);
    expect(element.textContent).toBe(stopped);
    expect(sounds.calls.length).toBe(ticks);
  });

  it('stops watching once disposed', async () => {
    const sounds = recordSounds();
    const element = label();
    count(element, { format: whole, duration: 0.1 }).dispose();
    element.dataset.value = '9';
    await sounds.settle(200);
    expect(element.textContent).toBe('0');
  });
});
