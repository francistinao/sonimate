import { afterEach, describe, expect, it, vi } from 'vitest';
import { scrollIntent } from './scroll-intent.ts';

const frames = async (count = 3) => {
  for (let index = 0; index < count; index += 1) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
};

function page(): HTMLDivElement {
  const before = document.createElement('div');
  before.style.height = '1500px';
  const target = document.createElement('div');
  target.style.height = '200px';
  const after = document.createElement('div');
  after.style.height = '1500px';
  document.body.append(before, target, after);
  return target;
}

const absoluteTop = (element: Element) => element.getBoundingClientRect().top + window.scrollY;
const centre = (element: Element) =>
  window.scrollTo(0, absoluteTop(element) - (window.innerHeight - 200) / 2);
const liftOf = (element: HTMLElement) =>
  Number.parseFloat(element.style.translate.split(' ')[1] ?? '0');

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
  window.scrollTo(0, 0);
  document.body.replaceChildren();
});

describe('scroll intent', () => {
  it('moves parallax elements with the scroll', async () => {
    const target = page();
    scrollIntent(target, { preset: 'parallax', speed: 0.2 });
    window.scrollTo(0, absoluteTop(target) - window.innerHeight);
    await frames();
    expect(liftOf(target)).toBeCloseTo(20, 0);
    centre(target);
    await frames();
    expect(liftOf(target)).toBeCloseTo(0, 0);
  });

  it('fades in to full opacity at the centre', async () => {
    const target = page();
    scrollIntent(target);
    centre(target);
    await frames();
    expect(Number(target.style.opacity)).toBeCloseTo(1, 1);
    expect(Number(target.style.scale)).toBeCloseTo(1, 2);
  });

  it('tracks page progress on the element and its fill', async () => {
    page();
    const bar = document.createElement('div');
    const fill = document.createElement('div');
    fill.dataset.part = 'fill';
    bar.append(fill);
    document.body.prepend(bar);
    scrollIntent(bar, { preset: 'progress' });
    window.scrollTo(0, document.documentElement.scrollHeight);
    await frames();
    expect(Number(bar.style.getPropertyValue('--sonimate-scroll'))).toBeCloseTo(1, 2);
    expect(fill.style.scale).toMatch(/^1( 1)?$/);
  });

  it('leaves parallax and fade still under reduced motion but keeps progress', async () => {
    reduceMotion();
    const target = page();
    scrollIntent(target, { preset: 'parallax' });
    const faded = page();
    scrollIntent(faded, { preset: 'fade' });
    const bar = document.createElement('div');
    document.body.prepend(bar);
    scrollIntent(bar, { preset: 'progress' });
    window.scrollTo(0, document.documentElement.scrollHeight);
    await frames();
    expect(target.style.translate).toBe('');
    expect(faded.style.opacity).toBe('');
    expect(Number(bar.style.getPropertyValue('--sonimate-scroll'))).toBeCloseTo(1, 2);
  });
});
