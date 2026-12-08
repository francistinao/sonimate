import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CurveTransition } from '../lib/curve.ts';
import { SpringEditor } from './spring-editor.tsx';

const host = document.createElement('div');
host.style.width = '400px';
document.body.append(host);
const root = createRoot(host);

afterEach(() => flushSync(() => root.render(null)));

function mount(transition: CurveTransition, onCommit = vi.fn()) {
  flushSync(() =>
    root.render(createElement(SpringEditor, { transition, moments: ['start'], onCommit })),
  );
  return onCommit;
}

const handle = () => host.querySelector<HTMLElement>('[role="slider"]');

describe('SpringEditor', () => {
  it('commits the dragged spring', () => {
    const onCommit = mount('snappy');
    const box = host.querySelector<HTMLElement>('[data-curve-box]');
    if (!box) throw new Error('missing box');
    const { left, top, width, height } = box.getBoundingClientRect();
    const at = (type: string, x: number, y: number, target: EventTarget) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          clientX: left + x * width,
          clientY: top + y * height,
        }),
      );
    flushSync(() => at('pointerdown', 0.1, 0.9, box));
    flushSync(() => at('pointermove', 0.75, 0.25, window));
    flushSync(() => at('pointerup', 0.75, 0.25, window));
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith({ duration: 0.94, bounce: 0.45 });
  });

  it('nudges with the keyboard', () => {
    const onCommit = mount({ type: 'spring', duration: 0.5, bounce: 0.3 });
    const slider = handle();
    if (!slider) throw new Error('missing handle');
    slider.focus();
    flushSync(() =>
      slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true })),
    );
    expect(onCommit).toHaveBeenCalledWith({ duration: 0.5, bounce: 0.35 });
  });

  it('moves the handle to a preset', () => {
    mount('snappy');
    mount('smooth');
    expect(handle()?.getAttribute('aria-valuetext')).toMatch(/^0\.50 s · bounce 0\.00/);
  });

  it('is read-only for tweens', () => {
    mount({ type: 'tween', duration: 0.3 });
    expect(handle()).toBeNull();
    expect(host.querySelector('svg path')).not.toBeNull();
  });
});
