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
  it('cleans up from the component body when the ref runs outside it', async () => {
    const button = document.createElement('button');
    document.body.append(button);
    let ref: ((element: HTMLElement) => void) | undefined;
    const dispose = createRoot((disposeRoot) => {
      ref = intent('press');
      return disposeRoot;
    });
    ref?.(button);
    pointerDown(button);
    await sounds.settle(20);
    expect(sounds.heard()).toEqual(['press']);
    dispose();
    sounds.calls.length = 0;
    pointerDown(button);
    await sounds.settle(20);
    expect(sounds.heard()).toEqual([]);
  });

  it('attaches several intents', async () => {
    const button = document.createElement('button');
    document.body.append(button);
    let both = intent('press');
    const dispose = createRoot((disposeRoot) => {
      both = intent(['press', 'success']);
      return disposeRoot;
    });
    both(button);
    pointerDown(button);
    await both.play();
    await sounds.settle(20);
    expect(sounds.heard()).toEqual(['press', 'success']);
    dispose();
  });

  it('exposes show and hide for open', async () => {
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    let sheet = intent('open');
    const dispose = createRoot((disposeRoot) => {
      sheet = intent('open');
      return disposeRoot;
    });
    sheet(dialog);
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
