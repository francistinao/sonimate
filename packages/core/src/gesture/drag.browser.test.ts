import { afterEach, describe, expect, it } from 'vitest';
import { type DragOptions, drag } from './drag.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function box(): HTMLElement {
  const element = document.createElement('div');
  element.style.cssText = 'width:100px;height:100px;background:#ccc';
  document.body.append(element);
  return element;
}

function pointer(target: EventTarget, type: string, x: number, y: number) {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      pointerId: 1,
      isPrimary: true,
      clientX: x,
      clientY: y,
    }),
  );
}

async function gesture(element: HTMLElement, path: readonly [number, number][], end = 'pointerup') {
  const [first = [0, 0]] = path;
  pointer(element, 'pointerdown', first[0], first[1]);
  for (const [x, y] of path.slice(1)) {
    await wait(16);
    pointer(element, 'pointermove', x, y);
  }
  const last = path.at(-1) ?? first;
  pointer(element, end, last[0], last[1]);
}

function settled(options: DragOptions = {}) {
  let resolve: () => void = () => {};
  const done = new Promise<void>((r) => {
    resolve = r;
  });
  return { options: { ...options, onSettle: () => resolve() }, done };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('drag', () => {
  it('follows the pointer', async () => {
    const element = box();
    const controls = drag(element);
    pointer(element, 'pointerdown', 10, 10);
    pointer(element, 'pointermove', 60, 30);
    expect(controls.x.get()).toBe(50);
    expect(controls.y.get()).toBe(20);
    expect(element.style.translate).toBe('50px 20px');
  });

  it('locks to one axis', () => {
    const element = box();
    const controls = drag(element, { axis: 'x' });
    pointer(element, 'pointerdown', 10, 10);
    pointer(element, 'pointermove', 60, 90);
    expect(controls.x.get()).toBe(50);
    expect(controls.y.get()).toBe(0);
  });

  it('pulls elastically past its bounds', () => {
    const element = box();
    const controls = drag(element, { axis: 'x', bounds: { right: 20 } });
    pointer(element, 'pointerdown', 0, 0);
    pointer(element, 'pointermove', 110, 0);
    expect(controls.x.get()).toBeCloseTo(20 + (1 - 1 / ((90 * 0.55) / 100 + 1)) * 100, 6);
  });

  it('stops at its bounds when not elastic', () => {
    const element = box();
    const controls = drag(element, { axis: 'x', bounds: { right: 20 }, elastic: false });
    pointer(element, 'pointerdown', 0, 0);
    pointer(element, 'pointermove', 110, 0);
    expect(controls.x.get()).toBe(20);
  });

  it('carries a fling and settles inside its bounds', async () => {
    const element = box();
    const { options, done } = settled({ axis: 'x', bounds: { left: 0, right: 100 } });
    const controls = drag(element, options);
    await gesture(element, [
      [0, 0],
      [20, 0],
      [40, 0],
      [60, 0],
    ]);
    await done;
    expect(controls.x.get()).toBe(100);
  });

  it('springs to the nearest snap point', async () => {
    const element = box();
    const { options, done } = settled({ axis: 'x', snap: { x: [0, 100, 200] } });
    const controls = drag(element, options);
    pointer(element, 'pointerdown', 0, 0);
    pointer(element, 'pointermove', 140, 0);
    await wait(150);
    pointer(element, 'pointerup', 140, 0);
    await done;
    expect(controls.x.get()).toBe(100);
  });

  it('settles when the pointer is cancelled', async () => {
    const element = box();
    const { options, done } = settled({ axis: 'x', bounds: { right: 0 } });
    const controls = drag(element, options);
    await gesture(
      element,
      [
        [0, 0],
        [80, 0],
      ],
      'pointercancel',
    );
    await done;
    expect(controls.x.get()).toBe(0);
  });

  it('reports start, moves and end', () => {
    const element = box();
    const events: string[] = [];
    drag(element, {
      onStart: () => events.push('start'),
      onMove: (state) => events.push(`move ${state.x}`),
      onEnd: () => events.push('end'),
    });
    pointer(element, 'pointerdown', 0, 0);
    pointer(element, 'pointermove', 5, 0);
    pointer(element, 'pointerup', 5, 0);
    expect(events).toEqual(['start', 'move 5', 'end']);
  });

  it('removes its listeners on dispose', () => {
    const element = box();
    const controls = drag(element);
    controls.dispose();
    pointer(element, 'pointerdown', 0, 0);
    pointer(element, 'pointermove', 50, 0);
    expect(controls.x.get()).toBe(0);
  });

  it('lands on its snap point when motion is reduced', async () => {
    const element = box();
    const { options, done } = settled({
      axis: 'x',
      snap: { x: [0, 100] },
      momentum: false,
      reducedMotion: 'always',
    });
    const controls = drag(element, options);
    await gesture(element, [
      [0, 0],
      [70, 0],
    ]);
    await done;
    expect(controls.x.get()).toBe(100);
  });

  it('returns inside its bounds when motion is reduced', async () => {
    const element = box();
    const { options, done } = settled({
      axis: 'x',
      bounds: { left: 0, right: 50 },
      momentum: false,
      reducedMotion: 'always',
    });
    const controls = drag(element, options);
    await gesture(element, [
      [0, 0],
      [120, 0],
    ]);
    await done;
    expect(controls.x.get()).toBe(50);
  });

  it('does not report a settle after it is disposed mid-settle', async () => {
    const element = box();
    let settles = 0;
    const controls = drag(element, { axis: 'x', onSettle: () => (settles += 1) });
    await gesture(element, [
      [0, 0],
      [40, 0],
      [120, 0],
    ]);
    controls.dispose();
    await wait(600);
    expect(settles).toBe(0);
  });

  it('sets touch-action for its axis and restores it on dispose', () => {
    const horizontal = box();
    const free = box();
    const authored = box();
    authored.style.touchAction = 'manipulation';
    const controls = [drag(horizontal, { axis: 'x' }), drag(free), drag(authored, { axis: 'y' })];
    expect(horizontal.style.touchAction).toBe('pan-y');
    expect(free.style.touchAction).toBe('none');
    expect(authored.style.touchAction).toBe('manipulation');
    for (const control of controls) control.dispose();
    expect(horizontal.style.touchAction).toBe('');
    expect(free.style.touchAction).toBe('');
    expect(authored.style.touchAction).toBe('manipulation');
  });

  it('continues from the translate it was left at', () => {
    const element = box();
    element.style.translate = '80px 10px';
    const controls = drag(element);
    pointer(element, 'pointerdown', 0, 0);
    pointer(element, 'pointermove', 10, 5);
    expect(controls.x.get()).toBe(90);
    expect(controls.y.get()).toBe(15);
  });

  it('captures the pointer it drags with', () => {
    const element = box();
    const captured: number[] = [];
    element.setPointerCapture = (id: number) => {
      captured.push(id);
    };
    drag(element);
    pointer(element, 'pointerdown', 0, 0);
    expect(captured).toEqual([1]);
  });

  it('reports no velocity on a locked axis', async () => {
    const element = box();
    const seen: number[] = [];
    drag(element, { axis: 'x', onMove: (state) => seen.push(state.velocityY) });
    await gesture(element, [
      [0, 0],
      [0, 60],
      [0, 120],
    ]);
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((velocity) => velocity === 0)).toBe(true);
  });

  it('blocks text selection only while dragging', () => {
    const element = box();
    drag(element);
    const select = () => {
      const event = new Event('selectstart', { bubbles: true, cancelable: true });
      document.body.dispatchEvent(event);
      return event.defaultPrevented;
    };
    pointer(element, 'pointerdown', 0, 0);
    expect(select()).toBe(true);
    pointer(element, 'pointerup', 0, 0);
    expect(select()).toBe(false);
  });
});
