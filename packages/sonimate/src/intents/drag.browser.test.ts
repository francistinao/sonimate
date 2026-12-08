import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import { drag as attachDrag, type DragIntentOptions } from './drag.ts';
import type { IntentControls } from './types.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);

function box(): HTMLElement {
  const element = document.createElement('div');
  element.style.cssText = 'width:80px;height:80px;background:#ccc';
  document.body.append(element);
  return element;
}

const pointer = (target: EventTarget, type: string, x: number) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      pointerId: 1,
      isPrimary: true,
      clientX: x,
      clientY: 0,
    }),
  );

async function swipe(element: HTMLElement, points: readonly number[], end = 'pointerup') {
  pointer(element, 'pointerdown', points[0] ?? 0);
  for (const x of points.slice(1)) {
    await wait(16);
    pointer(element, 'pointermove', x);
  }
  await wait(150);
  pointer(element, end, points.at(-1) ?? 0);
}

const attached: IntentControls[] = [];
const drag = (element: HTMLElement, options?: DragIntentOptions) => {
  const controls = attachDrag(element, options);
  attached.push(controls);
  return controls;
};

afterEach(() => {
  for (const controls of attached.splice(0)) controls.dispose();
  document.body.replaceChildren();
});

describe('drag intent', () => {
  it('runs friction while dragging and stops it on release', async () => {
    const sounds = recordSounds();
    const element = box();
    drag(element, { axis: 'x' });
    await swipe(element, [0, 30, 60]);
    expect(sounds.follows[0]).toBe('start');
    expect(sounds.follows).toContain('level up');
    expect(sounds.follows.at(-1)).toBe('stop');
  });

  it('plays a detent each time a snap point is crossed', async () => {
    const sounds = recordSounds();
    const element = box();
    drag(element, { axis: 'x', snap: { x: [50, 100] }, momentum: false });
    pointer(element, 'pointerdown', 0);
    pointer(element, 'pointermove', 40);
    pointer(element, 'pointermove', 70);
    pointer(element, 'pointermove', 120);
    pointer(element, 'pointermove', 90);
    expect(cues(sounds.calls)).toEqual(['detent', 'detent', 'detent']);
  });

  it('plays drop once when a drag settles', async () => {
    const sounds = recordSounds();
    const element = box();
    drag(element, { axis: 'x', bounds: { left: 0, right: 40 }, momentum: false });
    await swipe(element, [0, 20, 90]);
    await wait(900);
    expect(cues(sounds.calls)).toEqual(['drop']);
  });

  it('stays quiet for a click without movement', async () => {
    const sounds = recordSounds();
    const element = box();
    drag(element, { axis: 'x', bounds: { left: 0, right: 40 } });
    pointer(element, 'pointerdown', 10);
    pointer(element, 'pointerup', 10);
    await wait(100);
    expect(sounds.calls).toEqual([]);
  });

  it('stops friction when the pointer is cancelled', async () => {
    const sounds = recordSounds();
    const element = box();
    drag(element, { axis: 'x' });
    await swipe(element, [0, 30], 'pointercancel');
    expect(sounds.follows.at(-1)).toBe('stop');
  });

  it('is silent with sound off', async () => {
    const sounds = recordSounds();
    const element = box();
    drag(element, { axis: 'x', snap: { x: [50] }, sound: false });
    await swipe(element, [0, 60, 120]);
    await wait(900);
    expect(sounds.calls).toEqual([]);
    expect(sounds.follows).toEqual([]);
  });

  it('lets friction fall silent while the pointer holds still', async () => {
    const sounds = recordSounds();
    const element = box();
    drag(element, { axis: 'x' });
    pointer(element, 'pointerdown', 0);
    for (const x of [30, 60, 90]) {
      await wait(16);
      pointer(element, 'pointermove', x);
    }
    await wait(200);
    expect(sounds.follows.at(-1)).toBe('level zero');
    pointer(element, 'pointerup', 90);
  });
  it('plays stretch once when elastic overscroll passes 24 px', async () => {
    const sounds = recordSounds();
    const element = box();
    drag(element, { axis: 'x', bounds: { left: 0, right: 0 }, momentum: false });
    await swipe(element, [0, 60, 120, 0, 120]);
    expect(sounds.heard().filter((cue) => cue === 'stretch')).toHaveLength(1);
    await wait(900);
    await swipe(element, [0, 60, 120]);
    expect(sounds.heard().filter((cue) => cue === 'stretch')).toHaveLength(2);
  });
});
