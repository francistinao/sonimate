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
});
