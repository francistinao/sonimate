import { afterEach, describe, expect, it } from 'vitest';
import { quick, recordSounds } from '../../test/record-sounds.ts';
import { press } from './press.ts';

function button(): HTMLButtonElement {
  const element = document.createElement('button');
  element.textContent = 'Save';
  document.body.append(element);
  return element;
}

const pointer = (element: Element, type: string) =>
  element.dispatchEvent(new PointerEvent(type, { bubbles: true }));
const key = (element: Element, type: string, init: KeyboardEventInit = {}) =>
  element.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', bubbles: true, ...init }));

afterEach(() => {
  document.body.replaceChildren();
});

describe('press', () => {
  it('scales down and plays press on pointerdown', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: quick });
    pointer(element, 'pointerdown');
    await sounds.settle(250);
    expect(getComputedStyle(element).scale).toBe('0.97');
    expect(sounds.calls.map((call) => call.cue)).toEqual(['press']);
    expect(sounds.calls[0]?.element).toBe(element);
  });

  it('scales back and plays release on pointerup', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: quick });
    pointer(element, 'pointerdown');
    pointer(element, 'pointerup');
    await sounds.settle(80);
    expect(getComputedStyle(element).scale).toMatch(/^(1|none)$/);
    expect(sounds.calls.map((call) => call.cue)).toEqual(['press', 'release']);
  });

  it('dips to the scale option', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: quick, scale: 0.9 });
    pointer(element, 'pointerdown');
    await sounds.settle(250);
    expect(getComputedStyle(element).scale).toBe('0.9');
  });

  it('presses in quickly even when the transition is slow', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: { type: 'tween', duration: 5 } });
    pointer(element, 'pointerdown');
    await sounds.settle(250);
    expect(Number(getComputedStyle(element).scale)).toBeCloseTo(0.97, 2);
  });

  it('springs back with the chosen transition', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: { type: 'tween', duration: 5 } });
    pointer(element, 'pointerdown');
    await sounds.settle(250);
    pointer(element, 'pointerup');
    await sounds.settle(150);
    expect(Number(getComputedStyle(element).scale)).toBeLessThan(0.98);
  });

  it('stays silent when the pointer leaves without a press', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: quick });
    pointer(element, 'pointerleave');
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });

  it('gives keyboard activation the same feedback and ignores key repeat', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: quick });
    key(element, 'keydown');
    key(element, 'keydown', { repeat: true });
    key(element, 'keyup');
    key(element, 'keydown', { key: 'a' });
    await sounds.settle(20);
    expect(sounds.calls.map((call) => call.cue)).toEqual(['press', 'release']);
  });

  it('animates without sound when sound is off', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: quick, sound: false });
    pointer(element, 'pointerdown');
    await sounds.settle(250);
    expect(getComputedStyle(element).scale).toBe('0.97');
    expect(sounds.calls).toEqual([]);
  });

  it('plays sound without moving when motion is off', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { motion: false });
    pointer(element, 'pointerdown');
    await sounds.settle(80);
    expect(getComputedStyle(element).scale).toBe('none');
    expect(sounds.calls.map((call) => call.cue)).toEqual(['press']);
  });

  it('keeps the press sound when released straight away', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: quick });
    pointer(element, 'pointerdown');
    pointer(element, 'pointerup');
    await sounds.settle(80);
    expect(sounds.heard()).toEqual(['press', 'release']);
  });

  it('scales back silently when the pointer is cancelled', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: quick });
    pointer(element, 'pointerdown');
    pointer(element, 'pointercancel');
    await sounds.settle(80);
    expect(sounds.heard()).toEqual(['press']);
    expect(getComputedStyle(element).scale).toMatch(/^(1|none)$/);
  });

  it('ignores secondary buttons', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: quick });
    element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 2 }));
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });

  it('ignores keys typed inside its descendants', async () => {
    const sounds = recordSounds();
    const card = document.createElement('div');
    const field = document.createElement('input');
    card.append(field);
    document.body.append(card);
    press(card, { transition: quick });
    key(field, 'keydown', { key: ' ' });
    key(field, 'keyup', { key: ' ' });
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });

  it('hands the scale back to the stylesheet once released', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: quick });
    pointer(element, 'pointerdown');
    await sounds.settle(60);
    pointer(element, 'pointerup');
    await sounds.settle(80);
    expect(element.style.scale).toBe('');
  });

  it('removes its listeners on dispose', async () => {
    const sounds = recordSounds();
    const element = button();
    press(element, { transition: quick }).dispose();
    pointer(element, 'pointerdown');
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });
});
