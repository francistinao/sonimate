import { afterEach, describe, expect, it } from 'vitest';
import { quick, recordSounds } from '../../test/record-sounds.ts';
import { notify } from './notify.ts';

afterEach(() => {
  document.body.replaceChildren();
});

function toast(): HTMLElement {
  const element = document.createElement('div');
  element.setAttribute('role', 'status');
  element.hidden = true;
  document.body.append(element);
  return element;
}

describe('notify', () => {
  it('slides in and plays notify on show', async () => {
    const sounds = recordSounds();
    const element = toast();
    await notify(element, { transition: quick }).show();
    await sounds.settle(20);
    expect(element.hidden).toBe(false);
    expect(getComputedStyle(element).opacity).toBe('1');
    expect(getComputedStyle(element).translate).toMatch(/^(0px|none)$/);
    expect(sounds.calls.map((call) => call.cue)).toEqual(['notify']);
  });

  it('leaves a stylesheet translate in place', async () => {
    const sounds = recordSounds();
    const sheet = document.createElement('style');
    sheet.textContent = '.centered { position: fixed; left: 50%; translate: -50% 0; }';
    document.head.append(sheet);
    const element = toast();
    element.className = 'centered';
    await notify(element, { transition: quick }).show();
    await sounds.settle(20);
    expect(element.style.translate).toBe('');
    expect(getComputedStyle(element).translate).toBe('-50%');
    sheet.remove();
  });

  it('fades out silently and hides on hide', async () => {
    const sounds = recordSounds();
    const element = toast();
    const controls = notify(element, { transition: quick });
    await controls.show();
    await controls.hide();
    await sounds.settle(20);
    expect(element.hidden).toBe(true);
    expect(sounds.calls.map((call) => call.cue)).toEqual(['notify']);
  });
});
