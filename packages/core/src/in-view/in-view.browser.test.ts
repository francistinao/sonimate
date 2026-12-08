import { afterEach, describe, expect, it } from 'vitest';
import { inView } from './in-view.ts';

const frames = (count = 4) =>
  new Promise<void>((resolve) => {
    let left = count;
    const step = () => (--left <= 0 ? resolve() : requestAnimationFrame(step));
    requestAnimationFrame(step);
  });

function scroller(): { root: HTMLElement; item: HTMLElement } {
  const root = document.createElement('div');
  root.style.cssText = 'height:100px;overflow:auto';
  const spacer = document.createElement('div');
  spacer.style.height = '400px';
  const item = document.createElement('div');
  item.style.height = '50px';
  root.append(spacer, item);
  document.body.append(root);
  return { root, item };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('inView', () => {
  it('calls back once when the element scrolls into view', async () => {
    const { root, item } = scroller();
    const seen: Element[] = [];
    inView(
      item,
      (entry) => {
        seen.push(entry.target);
      },
      { root },
    );
    await frames();
    expect(seen).toEqual([]);
    root.scrollTop = 400;
    await frames();
    root.scrollTop = 0;
    await frames();
    root.scrollTop = 400;
    await frames();
    expect(seen).toEqual([item]);
  });

  it('reports leaving when not limited to once', async () => {
    const { root, item } = scroller();
    const events: string[] = [];
    inView(
      item,
      () => {
        events.push('enter');
        return () => events.push('leave');
      },
      { root, once: false },
    );
    root.scrollTop = 400;
    await frames();
    root.scrollTop = 0;
    await frames();
    expect(events).toEqual(['enter', 'leave']);
  });

  it('stops observing', async () => {
    const { root, item } = scroller();
    const seen: Element[] = [];
    const stop = inView(
      item,
      (entry) => {
        seen.push(entry.target);
      },
      { root },
    );
    stop();
    root.scrollTop = 400;
    await frames();
    expect(seen).toEqual([]);
  });
});
