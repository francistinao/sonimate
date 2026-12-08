import { createRoot } from 'solid-js';
import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import { intent } from './intent.ts';

const sounds = recordSounds();

afterEach(() => {
  sounds.calls.length = 0;
  document.body.replaceChildren();
});

const pointerDown = (element: Element) =>
  element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));

describe('solid intent', () => {
  it('disposes when its owner is cleaned up', async () => {
    const button = document.createElement('button');
    document.body.append(button);
    const dispose = createRoot((disposeRoot) => {
      intent('press')(button);
      return disposeRoot;
    });
    pointerDown(button);
    await sounds.settle(20);
    expect(sounds.heard()).toEqual(['press']);
    dispose();
    sounds.calls.length = 0;
    pointerDown(button);
    await sounds.settle(20);
    expect(sounds.heard()).toEqual([]);
  });

  it('exposes show and hide for open', async () => {
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    const sheet = intent('open');
    const dispose = createRoot((disposeRoot) => {
      sheet(dialog);
      return disposeRoot;
    });
    await sheet.show();
    expect(dialog.open).toBe(true);
    await sheet.hide();
    expect(dialog.open).toBe(false);
    dispose();
  });

  it('resolves play, show and hide before attaching', async () => {
    const handle = intent('success');
    await expect(handle.play()).resolves.toBeUndefined();
    await expect(handle.show()).resolves.toBeUndefined();
    await expect(handle.hide()).resolves.toBeUndefined();
  });
});
