import { afterEach, describe, expect, it } from 'vitest';
import { quick, recordSounds } from '../../test/record-sounds.ts';
import { error } from './error.ts';
import { success } from './success.ts';

const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);

function field(): HTMLInputElement {
  const element = document.createElement('input');
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('success', () => {
  it('pops back to full size and plays success', async () => {
    const sounds = recordSounds();
    const element = field();
    await success(element, { transition: quick }).play();
    await sounds.settle(20);
    expect(getComputedStyle(element).scale).toMatch(/^(1|none)$/);
    expect(cues(sounds.calls)).toEqual(['success']);
  });
});

describe('error', () => {
  it('shakes, returns to rest and plays error', async () => {
    const sounds = recordSounds();
    const element = field();
    const shake = error(element).play();
    await sounds.settle(120);
    expect(getComputedStyle(element).translate).not.toBe('0px');
    await shake;
    expect(getComputedStyle(element).translate).toMatch(/^(0px|none)$/);
    expect(cues(sounds.calls)).toEqual(['error']);
  });

  it('plays when the field becomes invalid but not for its initial state', async () => {
    const sounds = recordSounds();
    const element = field();
    element.setAttribute('aria-invalid', 'true');
    const controls = error(element, { transition: quick });
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
    element.setAttribute('aria-invalid', 'false');
    element.setAttribute('aria-invalid', 'true');
    await sounds.settle(40);
    expect(cues(sounds.calls)).toEqual(['error']);
    controls.dispose();
    element.setAttribute('aria-invalid', 'false');
    element.setAttribute('aria-invalid', 'true');
    await sounds.settle(40);
    expect(cues(sounds.calls)).toEqual(['error']);
  });
});
