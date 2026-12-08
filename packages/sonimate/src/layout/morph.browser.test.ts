import { afterEach, describe, expect, it } from 'vitest';
import { quick, recordSounds } from '../../test/record-sounds.ts';
import { morph } from './morph.ts';

function row(): { list: HTMLElement; items: HTMLElement[] } {
  const list = document.createElement('div');
  list.style.cssText = 'display:flex;gap:8px';
  const items = ['a', 'b', 'c'].map((name) => {
    const item = document.createElement('div');
    item.textContent = name;
    item.style.cssText = 'width:40px;height:40px';
    return item;
  });
  list.append(...items);
  document.body.append(list);
  return { list, items };
}

const reverse = (list: HTMLElement) => () => list.append(...[...list.children].reverse());

afterEach(() => {
  document.body.replaceChildren();
});

describe('morph', () => {
  it('flips the elements and plays swish once', async () => {
    const sounds = recordSounds();
    const { list, items } = row();
    const controls = morph(items, reverse(list), { transition: quick });
    expect(controls.length).toBeGreaterThan(0);
    await Promise.all(controls.map((control) => control.finished));
    expect(sounds.heard()).toEqual(['swish']);
    expect(list.firstElementChild?.textContent).toBe('c');
  });

  it('sound false is silent', async () => {
    const sounds = recordSounds();
    const { list, items } = row();
    const controls = morph(items, reverse(list), { transition: quick, sound: false });
    await Promise.all(controls.map((control) => control.finished));
    expect(sounds.heard()).toEqual([]);
  });

  it('motion false just mutates', () => {
    recordSounds();
    const { list, items } = row();
    const controls = morph(items, reverse(list), { motion: false });
    expect(controls).toEqual([]);
    expect(list.firstElementChild?.textContent).toBe('c');
    expect(items.every((item) => item.style.translate === '')).toBe(true);
  });
  it('accepts a one-shot iterable of elements', async () => {
    recordSounds();
    const { list, items } = row();
    const controls = morph(items.values(), reverse(list), { transition: quick });
    expect(controls.length).toBeGreaterThan(0);
    await Promise.all(controls.map((control) => control.finished));
  });
  it('accepts an async mutate, as Vue updates the DOM on the next tick', async () => {
    const sounds = recordSounds();
    const { list, items } = row();
    const controls = await morph(
      items,
      async () => {
        await Promise.resolve();
        reverse(list)();
      },
      { transition: quick },
    );
    expect(controls.length).toBeGreaterThan(0);
    expect(sounds.heard()).toEqual(['swish']);
  });
});
