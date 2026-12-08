import { createElement, StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import { type IntentRef, useIntent } from './use-intent.ts';

const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);
let root: Root | null = null;

function render(element: Parameters<Root['render']>[0]): HTMLElement {
  const container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  flushSync(() => root?.render(element));
  return container;
}

function PressButton({ label, sound }: { label: string; sound?: boolean }) {
  return createElement(
    'button',
    {
      type: 'button',
      ref: useIntent<HTMLButtonElement>('press', sound === undefined ? {} : { sound }),
    },
    label,
  );
}

function Knob() {
  return createElement('div', {
    'data-testid': 'knob',
    style: { width: 40, height: 40 },
    ref: useIntent<HTMLDivElement>('drag', {
      axis: 'x',
      bounds: { left: 0, right: 30 },
      elastic: false,
    }),
  });
}

const sheetRef: { current: IntentRef<HTMLDialogElement> | null } = { current: null };

function Sheet() {
  const sheet = useIntent<HTMLDialogElement>('open', {
    transition: { type: 'tween', duration: 0.01 },
  });
  sheetRef.current = sheet;
  return createElement('dialog', { ref: sheet }, 'Sheet');
}

afterEach(() => {
  root?.unmount();
  root = null;
  document.body.replaceChildren();
});

function PressAndConfirm({ label }: { label: string }) {
  return createElement(
    'button',
    { type: 'button', ref: useIntent<HTMLButtonElement>(['press', 'success']) },
    label,
  );
}

describe('useIntent', () => {
  it('keeps one binding for an equal list of names across re-renders', async () => {
    const sounds = recordSounds();
    const container = render(createElement(PressAndConfirm, { label: 'Save' }));
    flushSync(() => root?.render(createElement(PressAndConfirm, { label: 'Saving' })));
    container.querySelector('button')?.dispatchEvent(new PointerEvent('pointerdown'));
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press']);
  });

  it('binds once under StrictMode', async () => {
    const sounds = recordSounds();
    const container = render(
      createElement(StrictMode, null, createElement(PressButton, { label: 'Save' })),
    );
    container.querySelector('button')?.dispatchEvent(new PointerEvent('pointerdown'));
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press']);
  });

  it('keeps one binding across re-renders', async () => {
    const sounds = recordSounds();
    const container = render(createElement(PressButton, { label: 'Save' }));
    flushSync(() => root?.render(createElement(PressButton, { label: 'Saving' })));
    container.querySelector('button')?.dispatchEvent(new PointerEvent('pointerdown'));
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press']);
  });

  it('rebinds when its options change', async () => {
    const sounds = recordSounds();
    const container = render(createElement(PressButton, { label: 'Save', sound: true }));
    flushSync(() => root?.render(createElement(PressButton, { label: 'Save', sound: false })));
    container.querySelector('button')?.dispatchEvent(new PointerEvent('pointerdown'));
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });

  it('passes intent specific options through', () => {
    recordSounds();
    const container = render(createElement(Knob));
    const knob = container.querySelector('[data-testid="knob"]');
    const at = (type: string, x: number, y: number) =>
      knob?.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 3,
          isPrimary: true,
          clientX: x,
          clientY: y,
        }),
      );
    at('pointerdown', 0, 0);
    at('pointermove', 80, 50);
    at('pointerup', 80, 50);
    expect(knob instanceof HTMLElement ? knob.style.translate : '').toBe('30px');
  });

  it('disposes on unmount', async () => {
    const sounds = recordSounds();
    const container = render(createElement(PressButton, { label: 'Save' }));
    const button = container.querySelector('button');
    root?.unmount();
    root = null;
    button?.dispatchEvent(new PointerEvent('pointerdown'));
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });

  it('exposes the intent controls on the ref', async () => {
    const sounds = recordSounds();
    const container = render(createElement(Sheet));
    await sheetRef.current?.show();
    await sounds.settle(20);
    expect(container.querySelector('dialog')?.open).toBe(true);
    expect(cues(sounds.calls)).toEqual(['open']);
  });
});
