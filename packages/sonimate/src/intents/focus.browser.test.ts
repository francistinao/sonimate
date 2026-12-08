import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { quick, recordSounds } from '../../test/record-sounds.ts';
import { focus } from './focus.ts';

const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);
const level = (element: HTMLElement) =>
  Number(element.style.getPropertyValue('--sonimate-focus') || 0);
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

function field(): HTMLInputElement {
  const element = document.createElement('input');
  document.body.append(element);
  return element;
}

async function tabTo(element: HTMLElement) {
  const before = document.createElement('button');
  element.before(before);
  before.focus();
  await userEvent.tab();
  expect(document.activeElement).toBe(element);
}

function reduceMotion() {
  vi.spyOn(globalThis, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query.includes('reduce'),
        media: query,
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('focus', () => {
  it('springs the focus variable on keyboard focus', async () => {
    const sounds = recordSounds();
    const input = field();
    focus(input);
    await tabTo(input);
    await sounds.settle(500);
    expect(level(input)).toBeCloseTo(1, 1);
    input.blur();
    await sounds.settle(500);
    expect(level(input)).toBeCloseTo(0, 1);
  });

  it('ignores pointer focus', async () => {
    const sounds = recordSounds();
    const button = document.createElement('button');
    button.textContent = 'Save';
    document.body.append(button);
    focus(button, { transition: quick });
    await userEvent.click(button);
    await sounds.settle(100);
    expect(level(button)).toBe(0);
  });

  it('is silent by default', async () => {
    const sounds = recordSounds();
    const input = field();
    focus(input, { transition: quick });
    await tabTo(input);
    await sounds.settle(50);
    expect(sounds.calls).toEqual([]);
  });

  it('plays tick when sound is true', async () => {
    const sounds = recordSounds();
    const input = field();
    focus(input, { transition: quick, sound: true });
    await tabTo(input);
    await sounds.settle(50);
    expect(cues(sounds.calls)).toEqual(['tick']);
  });

  it('jumps under reduced motion', async () => {
    reduceMotion();
    recordSounds();
    const input = field();
    focus(input);
    await tabTo(input);
    await nextFrame();
    await nextFrame();
    expect(level(input)).toBe(1);
  });

  it('sets the focus variable without motion', async () => {
    recordSounds();
    const input = field();
    focus(input, { motion: false });
    await tabTo(input);
    await nextFrame();
    expect(level(input)).toBe(1);
    input.blur();
    await nextFrame();
    expect(level(input)).toBe(0);
  });

  it('stops listening once disposed', async () => {
    const sounds = recordSounds();
    const input = field();
    focus(input, { transition: quick }).dispose();
    await tabTo(input);
    await sounds.settle(100);
    expect(level(input)).toBe(0);
  });
});
