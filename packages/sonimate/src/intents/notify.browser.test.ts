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
    expect(getComputedStyle(element).translate).toBe('0px');
    expect(sounds.calls.map((call) => call.cue)).toEqual(['notify']);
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
