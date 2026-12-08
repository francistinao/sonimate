import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import { pull as attachPull, type PullOptions } from './pull.ts';
import type { IntentControls } from './types.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
function canConstructTouches(): boolean {
  try {
    new TouchEvent('touchstart', {
      touches: [new Touch({ identifier: 0, target: document.body })],
    });
    return true;
  } catch {
    return false;
  }
}

const touchSupported = canConstructTouches();

function feed(): { container: HTMLElement; content: HTMLElement } {
  const container = document.createElement('div');
  container.style.cssText = 'height:200px;overflow:auto';
  const content = document.createElement('div');
  content.style.cssText = 'height:600px';
  container.append(content);
  document.body.append(container);
  return { container, content };
}

const pointer = (target: EventTarget, type: string, y: number) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      pointerId: 1,
      isPrimary: true,
      pointerType: 'mouse',
      clientX: 0,
      clientY: y,
    }),
  );

async function drag(target: HTMLElement, points: readonly number[], release = true) {
  pointer(target, 'pointerdown', points[0] ?? 0);
  for (const y of points.slice(1)) {
    await wait(16);
    pointer(target, 'pointermove', y);
  }
  if (release) pointer(target, 'pointerup', points.at(-1) ?? 0);
}

const touch = (target: HTMLElement, type: string, y: number) => {
  const point = new Touch({ identifier: 1, target, clientX: 0, clientY: y });
  return target.dispatchEvent(
    new TouchEvent(type, {
      bubbles: true,
      cancelable: true,
      touches: type === 'touchend' ? [] : [point],
      changedTouches: [point],
    }),
  );
};

const offsetY = (element: HTMLElement) =>
  Number.parseFloat(getComputedStyle(element).translate.split(/\s+/)[1] ?? '0');

function deferred() {
  let resolve = () => {};
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

const attached: IntentControls[] = [];
const pull = (container: HTMLElement, options?: PullOptions) => {
  const controls = attachPull(container, options);
  attached.push(controls);
  return controls;
};

afterEach(() => {
  for (const controls of attached.splice(0)) controls.dispose();
  document.body.replaceChildren();
});

describe('pull intent', () => {
  it('pulling down at the top moves the first child with rubber band', async () => {
    recordSounds();
    const { container, content } = feed();
    pull(container);
    await drag(content, [0, 50, 100], false);
    expect(offsetY(content)).toBeGreaterThan(0);
    expect(offsetY(content)).toBeLessThan(100);
  });

  it('crossing the threshold plays a detent once', async () => {
    const sounds = recordSounds();
    const { container, content } = feed();
    pull(container);
    await drag(content, [0, 100, 200, 250, 300], false);
    expect(sounds.heard().filter((cue) => cue === 'detent')).toHaveLength(1);
  });

  it('releasing past it holds open until onRefresh settles, then returns with drop', async () => {
    const sounds = recordSounds();
    const { container, content } = feed();
    const refresh = deferred();
    pull(container, { onRefresh: () => refresh.promise });
    await drag(content, [0, 100, 200, 300]);
    await wait(700);
    expect(offsetY(content)).toBeCloseTo(64, 0);
    expect(sounds.heard()).not.toContain('drop');
    refresh.resolve();
    await wait(800);
    expect(sounds.heard()).toContain('drop');
    expect(Math.abs(offsetY(content) || 0)).toBeLessThan(0.5);
  });

  it('releasing below it springs back silently', async () => {
    const sounds = recordSounds();
    const { container, content } = feed();
    pull(container);
    await drag(content, [0, 50, 100]);
    await wait(800);
    expect(Math.abs(offsetY(content) || 0)).toBeLessThan(0.5);
    expect(sounds.heard()).toEqual([]);
  });

  it('does nothing while the container is scrolled down', async () => {
    const sounds = recordSounds();
    const { container, content } = feed();
    container.scrollTop = 50;
    pull(container);
    await drag(content, [0, 100, 200, 300]);
    expect(content.style.translate).toBe('');
    if (touchSupported) {
      touch(content, 'touchstart', 0);
      expect(touch(content, 'touchmove', 200)).toBe(true);
      touch(content, 'touchend', 200);
    }
    expect(sounds.heard()).toEqual([]);
  });

  it.skipIf(!touchSupported)(
    'touch pulls work and prevent the default only while pulling',
    async () => {
      recordSounds();
      const { container, content } = feed();
      pull(container);
      touch(content, 'touchstart', 100);
      expect(touch(content, 'touchmove', 50)).toBe(true);
      expect(touch(content, 'touchmove', 200)).toBe(false);
      expect(offsetY(content)).toBeGreaterThan(0);
      touch(content, 'touchend', 200);
    },
  );

  it('sets overscroll-behavior-y: contain while attached and restores it on dispose', () => {
    const { container } = feed();
    container.style.overscrollBehaviorY = 'auto';
    const controls = pull(container);
    expect(container.style.overscrollBehaviorY).toBe('contain');
    controls.dispose();
    expect(container.style.overscrollBehaviorY).toBe('auto');
  });

  it('waitUntil from sonimate:refresh keeps it open', async () => {
    const sounds = recordSounds();
    const { container, content } = feed();
    const work = deferred();
    container.addEventListener('sonimate:refresh', (event) => {
      (event as CustomEvent<{ waitUntil(promise: Promise<void>): void }>).detail.waitUntil(
        work.promise,
      );
    });
    pull(container);
    await drag(content, [0, 100, 200, 300]);
    await wait(700);
    expect(offsetY(content)).toBeCloseTo(64, 0);
    work.resolve();
    await wait(800);
    expect(sounds.heard()).toContain('drop');
  });
  it('sonimate:refresh bubbles so a page can listen once', async () => {
    recordSounds();
    const { container, content } = feed();
    const heardBy: string[] = [];
    document.body.addEventListener('sonimate:refresh', () => heardBy.push('body'));
    pull(container);
    await drag(content, [0, 100, 200, 300]);
    await wait(50);
    expect(heardBy).toEqual(['body']);
  });
  it('a mouse pull cancels text selection so the browser does not drag-scroll the feed', () => {
    recordSounds();
    const { container, content } = feed();
    pull(container);
    const down = new PointerEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      isPrimary: true,
      pointerType: 'mouse',
      clientY: 0,
    });
    content.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    const select = new Event('selectstart', { bubbles: true, cancelable: true });
    content.dispatchEvent(select);
    expect(select.defaultPrevented).toBe(true);
    pointer(content, 'pointerup', 0);
  });
});
