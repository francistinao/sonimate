import { afterEach, describe, expect, it, vi } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import { loading } from './loading.ts';
import { typing } from './typing.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const opacity = (element: Element) => Number(getComputedStyle(element).opacity);
const lift = (element: Element) => getComputedStyle(element).translate;

function dots(): HTMLDivElement {
  const element = document.createElement('div');
  for (let index = 0; index < 3; index += 1) element.append(document.createElement('span'));
  for (const dot of element.children) (dot as HTMLElement).style.display = 'inline-block';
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

describe('loading', () => {
  it('pulses while busy and stops when done', async () => {
    const sounds = recordSounds();
    const element = document.createElement('div');
    element.setAttribute('aria-busy', 'true');
    document.body.append(element);
    loading(element);
    let lowest = 1;
    for (let step = 0; step < 12; step += 1) {
      await wait(100);
      lowest = Math.min(lowest, opacity(element));
    }
    expect(lowest).toBeLessThan(1);
    element.setAttribute('aria-busy', 'false');
    await wait(400);
    expect(opacity(element)).toBe(1);
    expect(element.style.opacity).toBe('');
    expect(sounds.calls).toEqual([]);
  });

  it('starts when it becomes busy and stops on dispose', async () => {
    recordSounds();
    const element = document.createElement('div');
    document.body.append(element);
    const controls = loading(element);
    element.setAttribute('aria-busy', 'true');
    await wait(500);
    expect(opacity(element)).toBeLessThan(1);
    controls.dispose();
    await wait(400);
    expect(opacity(element)).toBe(1);
  });
});

describe('typing', () => {
  it('bounces dots in turn while shown', async () => {
    const sounds = recordSounds();
    const element = dots();
    typing(element);
    await wait(200);
    const [first, , third] = [...element.children];
    if (!first || !third) throw new Error('missing dots');
    expect(lift(first)).not.toBe(lift(third));
    element.hidden = true;
    await wait(400);
    for (const dot of element.children) expect(lift(dot)).toMatch(/^(none|0px( 0px)?)$/);
    expect(sounds.calls).toEqual([]);
  });
});

describe('under reduced motion', () => {
  it('stays still', async () => {
    reduceMotion();
    recordSounds();
    const busy = document.createElement('div');
    busy.setAttribute('aria-busy', 'true');
    document.body.append(busy);
    loading(busy);
    const element = dots();
    typing(element);
    await wait(300);
    expect(opacity(busy)).toBe(1);
    for (const dot of element.children) expect(lift(dot)).toMatch(/^(none|0px( 0px)?)$/);
  });
});
