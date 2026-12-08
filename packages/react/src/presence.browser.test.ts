import { createElement, type ReactNode, StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { scaleIn, scaleOut } from 'sonimate/effects';
import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import { Presence } from './presence.ts';
import { useIntent } from './use-intent.ts';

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

function mount(node: ReactNode): HTMLElement {
  const container = document.body.querySelector('div') ?? document.createElement('div');
  if (!container.isConnected) document.body.append(container);
  root ??= createRoot(container);
  flushSync(() => root?.render(node));
  return container;
}

function Pressable({ renders }: { renders: number }) {
  const press = useIntent<HTMLButtonElement>('press');
  return createElement(
    Presence,
    { exit: { opacity: 0 } },
    createElement(
      'button',
      { key: 'only', type: 'button', ref: press, 'data-renders': renders },
      'press',
    ),
  );
}

describe('Presence with refs and StrictMode', () => {
  it('attaches a child intent once across re-renders', async () => {
    const sounds = recordSounds();
    const container = mount(createElement(Pressable, { renders: 0 }));
    mount(createElement(Pressable, { renders: 1 }));
    mount(createElement(Pressable, { renders: 2 }));
    container.querySelector('button')?.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        pointerId: 1,
        isPrimary: true,
        button: 0,
      }),
    );
    await sounds.settle(50);
    expect(sounds.calls.filter((call) => call.cue === 'press')).toHaveLength(1);
  });

  it('brings a returning child back to full opacity under StrictMode', async () => {
    const strictList = (items: readonly string[]) =>
      mount(
        createElement(
          StrictMode,
          null,
          createElement(
            Presence,
            {
              enter: { opacity: 0 },
              exit: { opacity: 0 },
              transition: { type: 'tween', duration: 0.2 },
            },
            items.map((item) => createElement('p', { key: item, 'data-item': item }, item)),
          ),
        ),
      );
    const container = strictList(['a', 'b']);
    strictList(['a']);
    await wait(80);
    strictList(['a', 'b']);
    await wait(500);
    const returned = container.querySelector('[data-item="b"]');
    expect(returned ? getComputedStyle(returned).opacity : 'missing').toBe('1');
    expect(shown(container)).toEqual(['a', 'b']);
  });
});

describe('Presence with effects', () => {
  const effectList = (items: readonly string[]) =>
    mount(
      createElement(
        Presence,
        { enter: scaleIn, exit: scaleOut, transition: quick },
        items.map((item) => createElement('p', { key: item, 'data-item': item }, item)),
      ),
    );

  it('plays an enter effect with its sound', async () => {
    const sounds = recordSounds();
    const container = effectList(['a']);
    effectList(['a', 'b']);
    await wait(200);
    expect(sounds.heard()).toEqual(['pop']);
    const added = container.querySelector('[data-item="b"]');
    expect(added ? getComputedStyle(added).opacity : 'missing').toBe('1');
  });

  it('runs an exit effect with its sound before unmounting', async () => {
    const sounds = recordSounds();
    const container = effectList(['a', 'b']);
    effectList(['a']);
    expect(shown(container)).toEqual(['a', 'b']);
    await wait(250);
    expect(shown(container)).toEqual(['a']);
    expect(sounds.heard()).toEqual(['plop']);
  });

  it('re-enters a child that returns during its exit effect', async () => {
    recordSounds();
    const container = effectList(['a', 'b']);
    effectList(['a']);
    effectList(['a', 'b']);
    await wait(250);
    expect(shown(container)).toEqual(['a', 'b']);
    const returned = container.querySelector('[data-item="b"]');
    expect(returned ? getComputedStyle(returned).opacity : 'missing').toBe('1');
  });
});
