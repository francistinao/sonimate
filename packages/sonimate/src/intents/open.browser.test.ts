import { afterEach, describe, expect, it } from 'vitest';
import { quick, recordSounds } from '../../test/record-sounds.ts';
import { open } from './open.ts';

const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);

function dialog(): HTMLDialogElement {
  const element = document.createElement('dialog');
  element.textContent = 'Sheet';
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('open', () => {
  it('animates a dialog in and plays open when it opens', async () => {
    const sounds = recordSounds();
    const element = dialog();
    open(element, { transition: quick });
    element.showModal();
    await sounds.settle(80);
    expect(getComputedStyle(element).opacity).toBe('1');
    expect(getComputedStyle(element).scale).toMatch(/^(1|none)$/);
    expect(cues(sounds.calls)).toEqual(['open']);
  });

  it('animates out, plays close once and then closes on hide', async () => {
    const sounds = recordSounds();
    const element = dialog();
    const controls = open(element, { transition: quick });
    await controls.show();
    expect(element.open).toBe(true);
    await controls.hide();
    await sounds.settle(20);
    expect(element.open).toBe(false);
    expect(cues(sounds.calls)).toEqual(['open', 'close']);
  });

  it('plays close when something else closes it', async () => {
    const sounds = recordSounds();
    const element = dialog();
    open(element, { transition: quick });
    element.showModal();
    element.close();
    await sounds.settle(40);
    expect(cues(sounds.calls)).toEqual(['open', 'close']);
  });

  it('stays silent for an element that starts open', async () => {
    const sounds = recordSounds();
    const element = dialog();
    element.show();
    open(element, { transition: quick });
    await sounds.settle(40);
    expect(sounds.calls).toEqual([]);
  });

  it('follows the hidden attribute', async () => {
    const sounds = recordSounds();
    const element = document.createElement('div');
    element.hidden = true;
    document.body.append(element);
    open(element, { transition: quick });
    element.hidden = false;
    await sounds.settle(40);
    element.hidden = true;
    await sounds.settle(40);
    expect(cues(sounds.calls)).toEqual(['open', 'close']);
  });

  it('follows a popover', async () => {
    const sounds = recordSounds();
    const element = document.createElement('div');
    element.popover = 'auto';
    document.body.append(element);
    const controls = open(element, { transition: quick });
    await controls.show();
    expect(element.matches(':popover-open')).toBe(true);
    await controls.hide();
    expect(element.matches(':popover-open')).toBe(false);
    await sounds.settle(40);
    expect(cues(sounds.calls)).toEqual(['open', 'close']);
  });

  it('keeps it open when shown again during the exit', async () => {
    const sounds = recordSounds();
    const element = dialog();
    const controls = open(element, { transition: { type: 'tween', duration: 0.1 } });
    await controls.show();
    const hiding = controls.hide();
    await controls.show();
    await hiding;
    expect(element.open).toBe(true);
    await sounds.settle(150);
    expect(getComputedStyle(element).opacity).toBe('1');
  });

  it('stops watching on dispose', async () => {
    const sounds = recordSounds();
    const element = dialog();
    open(element, { transition: quick }).dispose();
    element.showModal();
    await sounds.settle(40);
    expect(sounds.calls).toEqual([]);
  });
});
