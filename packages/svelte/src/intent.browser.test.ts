import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import AttachFixture from '../test/attach-fixture.svelte';
import { intent } from './intent.ts';

const sounds = recordSounds();

afterEach(() => {
  sounds.calls.length = 0;
  document.body.replaceChildren();
});

const pointerDown = (element: Element) =>
  element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));

describe('svelte intent', () => {
  it('attaches through {@attach} in a real component', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    const app = mount(AttachFixture, { target });
    flushSync();
    const button = target.querySelector('button');
    if (!button) throw new Error('nothing rendered');
    pointerDown(button);
    await sounds.settle(20);
    expect(sounds.heard()).toEqual(['press']);
    await unmount(app);
    sounds.calls.length = 0;
    pointerDown(button);
    await sounds.settle(20);
    expect(sounds.heard()).toEqual([]);
  });

  it('attaches several intents', async () => {
    const button = document.createElement('button');
    document.body.append(button);
    const both = intent(['press', 'success']);
    const cleanup = both(button);
    pointerDown(button);
    await both.play();
    await sounds.settle(20);
    expect(sounds.heard()).toEqual(['press', 'success']);
    if (typeof cleanup === 'function') cleanup();
  });

  it('exposes show and hide for open', async () => {
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    const sheet = intent('open');
    const cleanup = sheet(dialog);
    await sheet.show();
    expect(dialog.open).toBe(true);
    await sheet.hide();
    expect(dialog.open).toBe(false);
    if (typeof cleanup === 'function') cleanup();
  });

  it('resolves play, show and hide before attaching', async () => {
    const handle = intent('success');
    await expect(handle.play()).resolves.toBeUndefined();
    await expect(handle.show()).resolves.toBeUndefined();
    await expect(handle.hide()).resolves.toBeUndefined();
  });
});
