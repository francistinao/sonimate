import { render } from '@solidjs/web';
import { createComponent, createSignal, flush, mapArray } from 'solid-js';
import { predictDuration } from 'sonimate';
import { fallAway } from 'sonimate/effects';
import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import { Presence, type PresenceProps } from './presence.ts';

const sounds = recordSounds();
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const disposers: (() => void)[] = [];

afterEach(() => {
  for (const dispose of disposers.splice(0)) dispose();
  sounds.calls.length = 0;
  document.body.replaceChildren();
});

function view(props: Omit<PresenceProps, 'children'>, initial: readonly string[]) {
  const container = document.createElement('ul');
  document.body.append(container);
  const [items, setItems] = createSignal(initial);
  disposers.push(
    render(() => {
      const list = mapArray(items, (text) => {
        const item = document.createElement('li');
        item.textContent = text;
        return item;
      });
      return createComponent(Presence, {
        ...props,
        get children() {
          return list();
        },
      });
    }, container),
  );
  flush();
  return {
    set(next: readonly string[]) {
      setItems(next);
      flush();
    },
    texts: () => [...container.querySelectorAll('li')].map((item) => item.textContent),
    item: (text: string) =>
      [...container.querySelectorAll('li')].find((item) => item.textContent === text),
  };
}

const opacityOf = (element: Element | undefined) =>
  element ? Number(getComputedStyle(element).opacity) : Number.NaN;
const settleMs = predictDuration('smooth') * 1000 + 150;

describe('solid Presence', () => {
  it('keeps a removed child until its exit settles', async () => {
    const list = view({ exit: { opacity: 0 } }, ['a', 'b', 'c']);
    list.set(['a', 'c']);
    await wait(50);
    expect(list.texts()).toEqual(['a', 'b', 'c']);
    await wait(settleMs);
    expect(list.texts()).toEqual(['a', 'c']);
  });

  it('keeps the order of remaining children', async () => {
    const list = view({ exit: { opacity: 0 } }, ['a', 'b', 'c']);
    list.set(['a', 'c', 'd']);
    await wait(50);
    expect(list.texts()).toEqual(['a', 'b', 'c', 'd']);
    await wait(settleMs);
    expect(list.texts()).toEqual(['a', 'c', 'd']);
  });

  it('enters children added after mount', async () => {
    const list = view({ enter: { opacity: 0 }, exit: { opacity: 0 } }, ['a']);
    list.set(['a', 'b']);
    await wait(40);
    expect(opacityOf(list.item('b'))).toBeLessThan(1);
    await wait(settleMs);
    expect(opacityOf(list.item('b'))).toBe(1);
  });

  it('does not animate the first render', async () => {
    const list = view({ enter: { opacity: 0 }, exit: { opacity: 0 } }, ['a']);
    await wait(40);
    expect(opacityOf(list.item('a'))).toBe(1);
  });

  it('runs exit effects with their sound', async () => {
    const list = view({ exit: fallAway }, ['a', 'b']);
    list.set(['a']);
    await sounds.settle(40);
    expect(sounds.heard()).toEqual(fallAway.sound.map((sound) => sound.cue));
  });

  it('ends visible when re-added mid-exit', async () => {
    const list = view({ enter: { opacity: 0 }, exit: { opacity: 0 } }, ['a', 'b']);
    list.set(['a']);
    await wait(60);
    list.set(['a', 'b']);
    await wait(settleMs + 300);
    expect(list.texts()).toEqual(['a', 'b']);
    const item = list.item('b');
    expect(opacityOf(item)).toBe(1);
    expect(item?.style.opacity).toBe('');
  });
});
