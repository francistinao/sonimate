import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import type { Choreography } from './choreography.ts';
import { icon } from './icon.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const blink: Choreography = {
  name: 'test-blink',
  duration: 0.05,
  parts: {
    mark: { keyframes: { opacity: [1, 0.5, 1] }, transition: { type: 'tween', duration: 0.05 } },
  },
  strikes: [{ material: 'tick', atSeconds: 0 }],
};

function button(): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.innerHTML =
    '<svg viewBox="0 0 24 24"><g data-part="mark"><path d="M20 6 9 17l-5-5"/></g></svg>';
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('icon intent', () => {
  it('plays its choreography on click by default', async () => {
    const sounds = recordSounds();
    const element = button();
    const controls = icon(element, { choreography: blink });
    element.click();
    await wait(20);
    expect(sounds.heard()).toEqual(['test-blink']);
    controls.dispose();
  });

  it('plays on hover when asked', async () => {
    const sounds = recordSounds();
    const element = button();
    const controls = icon(element, { choreography: blink, trigger: 'hover' });
    element.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    element.click();
    await wait(20);
    expect(sounds.heard()).toEqual(['test-blink']);
    controls.dispose();
  });

  it('waits for play() when manual', async () => {
    const sounds = recordSounds();
    const element = button();
    const controls = icon(element, { choreography: blink, trigger: 'manual' });
    element.click();
    await wait(20);
    expect(sounds.calls).toHaveLength(0);
    await controls.play();
    expect(sounds.heard()).toEqual(['test-blink']);
    controls.dispose();
  });

  it('restarts instead of stacking when played again mid-run', async () => {
    const sounds = recordSounds();
    const element = button();
    const controls = icon(element, { choreography: blink });
    element.click();
    element.click();
    await wait(120);
    expect(sounds.calls.map((call) => call.aborted)).toEqual([true, false]);
    controls.dispose();
  });

  it('stops listening once disposed', async () => {
    const sounds = recordSounds();
    const element = button();
    icon(element, { choreography: blink }).dispose();
    element.click();
    await wait(20);
    expect(sounds.calls).toHaveLength(0);
  });
});

describe('icon intent disposal', () => {
  it('lets a running choreography finish when disposed by the click it answered', async () => {
    const sounds = recordSounds();
    const element = button();
    const controls = icon(element, { choreography: blink });
    element.click();
    controls.dispose();
    await wait(150);
    expect(sounds.calls.map((call) => call.aborted)).toEqual([false]);
    const part = element.querySelector('[data-part="mark"]');
    expect(part instanceof SVGElement ? part.style.length : -1).toBe(0);
  });
});
