import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { SoundEvent, SoundListener } from 'sonimate';
import { afterEach, describe, expect, it } from 'vitest';
import { setMuted } from '../lib/sound.ts';
import { DemoStage } from './demo-stage.tsx';

const host = document.createElement('div');
document.body.append(host);
const root = createRoot(host);

afterEach(() => {
  flushSync(() => root.render(null));
  setMuted(false);
});

function mount(children: string | ReturnType<typeof createElement>) {
  let listener: SoundListener = () => {};
  const subscribe = (next: SoundListener) => {
    listener = next;
    return () => {};
  };
  flushSync(() => root.render(createElement(DemoStage, { subscribe, children })));
  return (event: SoundEvent) => flushSync(() => listener(event));
}

const cue = (name: string, element: Element): SoundEvent => ({
  kind: 'cue',
  cue: name,
  element,
  startTime: performance.now(),
  duration: 0.05,
  samples: Float32Array.of(0, 0.5, -0.25, 0),
  sampleRate: 48000,
});

const strip = () => host.querySelector('[aria-live="polite"]')?.textContent;

describe('SoundStrip', () => {
  it('starts idle', () => {
    mount('stage');
    expect(strip()).toBe('Sounds you trigger show here');
  });

  it('shows the cues played inside the card', () => {
    const emit = mount(createElement('button', { type: 'button' }, 'Save'));
    const button = host.querySelector('button');
    if (!button) throw new Error('missing button');
    button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    emit(cue('press', button));
    expect(strip()).toContain('press 0.00 s');
    expect(host.querySelector('[aria-hidden="true"] [data-bar]')).not.toBeNull();
  });

  it('ignores sounds played elsewhere', () => {
    const emit = mount('stage');
    emit(cue('tap', document.body));
    expect(strip()).toBe('Sounds you trigger show here');
  });

  it('clears and says Sound off when muted', () => {
    const emit = mount(createElement('button', { type: 'button' }, 'Save'));
    const button = host.querySelector('button');
    if (!button) throw new Error('missing button');
    emit(cue('press', button));
    flushSync(() => setMuted(true));
    expect(strip()).toBe('Sound off');
    flushSync(() => setMuted(false));
    expect(strip()).not.toContain('press');
  });
});
