import { afterEach, describe, expect, it } from 'vitest';
import { scroll } from './scroll.ts';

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

afterEach(() => {
  window.scrollTo(0, 0);
  document.body.replaceChildren();
});

describe('scroll', () => {
  it('scrubs keyframes as the element crosses the viewport', async () => {
    const target = page();
    const scrubbing = scroll(target, { opacity: [0, 1] });
    const top = absoluteTop(target);
    window.scrollTo(0, top - (window.innerHeight - 200) / 2);
    await frames();
    expect(Number(target.style.opacity)).toBeCloseTo(0.5, 1);
    window.scrollTo(0, top - window.innerHeight);
    await frames();
    expect(Number(target.style.opacity)).toBeCloseTo(0, 1);
    scrubbing.dispose();
    window.scrollTo(0, top);
    await frames();
    expect(Number(target.style.opacity)).toBeCloseTo(0, 1);
  });

  it('follows an app shell that scrolls instead of the page', async () => {
    const shell = document.createElement('main');
    shell.style.cssText = `height: ${window.innerHeight}px; overflow: auto`;
    document.body.append(shell);
    const target = page();
    shell.append(...document.body.querySelectorAll(':scope > div'));
    scroll(target, { opacity: [0, 1] });
    await frames();
    const top = target.getBoundingClientRect().top - shell.getBoundingClientRect().top;
    shell.scrollTop = top - (window.innerHeight - 200) / 2;
    await frames();
    expect(Number(target.style.opacity)).toBeCloseTo(0.5, 1);
  });

  it('keeps units when scrubbing', async () => {
    const target = page();
    scroll(target, { translate: ['0px 0px', '0px -100px'] });
    window.scrollTo(0, absoluteTop(target) - (window.innerHeight - 200) / 2);
    await frames();
    const [, y] = target.style.translate.split(' ');
    expect(Number.parseFloat(y ?? '')).toBeCloseTo(-50, 0);
    expect(target.style.translate).toMatch(/^0px -?[\d.]+px$/);
  });

  it('follows a scrolling container across its whole range', async () => {
    const container = document.createElement('div');
    container.style.height = '200px';
    container.style.overflow = 'auto';
    const content = document.createElement('div');
    content.style.height = '1000px';
    container.append(content);
    const bar = document.createElement('div');
    document.body.append(container, bar);
    scroll(bar, { opacity: [0, 1] }, { source: container, range: 'start-end' });
    container.scrollTop = 400;
    await frames();
    expect(Number(bar.style.opacity)).toBeCloseTo(0.5, 1);
    container.scrollTop = 800;
    await frames();
    expect(Number(bar.style.opacity)).toBeCloseTo(1, 1);
  });
});
