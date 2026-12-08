import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Presence } from './presence.ts';

const quick = { type: 'tween', duration: 0.05 } as const;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let root: Root | null = null;

function render(items: readonly string[]): HTMLElement {
  const container = document.body.querySelector('div') ?? document.createElement('div');
  if (!container.isConnected) document.body.append(container);
  root ??= createRoot(container);
  flushSync(() =>
    root?.render(
      createElement(
        Presence,
        { enter: { opacity: 0 }, exit: { opacity: 0 }, transition: quick },
        items.map((item) => createElement('p', { key: item, 'data-item': item }, item)),
      ),
    ),
  );
  return container;
}

const shown = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-item]')].map((node) => node.getAttribute('data-item'));

afterEach(() => {
  root?.unmount();
  root = null;
  document.body.replaceChildren();
});

describe('Presence', () => {
  it('keeps a removed child until its exit has played', async () => {
    const container = render(['a', 'b', 'c']);
    render(['a', 'c']);
    expect(shown(container)).toEqual(['a', 'b', 'c']);
    await wait(250);
    expect(shown(container)).toEqual(['a', 'c']);
  });

  it('animates children added after the first render', async () => {
    const container = render(['a']);
    render(['a', 'b']);
    const added = container.querySelector('[data-item="b"]');
    expect(Number(getComputedStyle(added ?? document.body).opacity)).toBeLessThan(0.5);
    await wait(250);
    expect(getComputedStyle(added ?? document.body).opacity).toBe('1');
    const first = container.querySelector('[data-item="a"]');
    expect(first instanceof HTMLElement ? first.style.opacity : 'missing').toBe('');
  });

  it('brings a child back if it returns during its exit', async () => {
    const container = render(['a', 'b']);
    render(['a']);
    render(['a', 'b']);
    await wait(250);
    expect(shown(container)).toEqual(['a', 'b']);
  });
});
