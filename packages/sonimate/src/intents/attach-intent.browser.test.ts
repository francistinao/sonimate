import { afterEach, describe, expect, it } from 'vitest';
import { quick, recordSounds } from '../../test/record-sounds.ts';
import { attachIntent, parseIntentNames } from './attach-intent.ts';

const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);

function button(): HTMLButtonElement {
  const element = document.createElement('button');
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('attachIntent with several names', () => {
  it('binds every intent and plays from the first that can', async () => {
    const sounds = recordSounds();
    const element = button();
    const controls = attachIntent(['press', 'success'], element, { transition: quick });
    element.dispatchEvent(new PointerEvent('pointerdown'));
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press']);
    await controls.play?.();
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press', 'success']);
  });

  it('disposes every intent', async () => {
    const sounds = recordSounds();
    const element = button();
    const controls = attachIntent(['success', 'press'], element);
    controls.dispose();
    element.dispatchEvent(new PointerEvent('pointerdown'));
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });
});

describe('parseIntentNames', () => {
  it('binds a listed name once and skips unknown names', async () => {
    const sounds = recordSounds();
    const element = button();
    const names = ['press', 'press', 'nope'] as unknown as readonly 'press'[];
    const controls = attachIntent(names, element, { transition: quick });
    element.dispatchEvent(new PointerEvent('pointerdown'));
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press']);
    controls.dispose();
  });

  it('gives inert controls for an unknown single name', () => {
    const controls = attachIntent('nope' as unknown as 'press', button());
    expect(() => controls.dispose()).not.toThrow();
  });

  it('keeps known names once, in order', () => {
    expect(parseIntentNames('press  press nope toggle')).toEqual(['press', 'toggle']);
  });

  it('reads nothing from a missing value', () => {
    expect(parseIntentNames(undefined)).toEqual([]);
  });
});
