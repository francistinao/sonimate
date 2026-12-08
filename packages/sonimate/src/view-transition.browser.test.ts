import { afterEach, describe, expect, it, vi } from 'vitest';
import { recordSounds } from '../test/record-sounds.ts';
import { type PageStyle, viewTransition } from './view-transition.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const newRoot = '::view-transition-new(root)';
const oldRoot = '::view-transition-old(root)';

function stubTransitions() {
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    value: (update: () => Promise<void>) => {
      const updateCallbackDone = Promise.resolve().then(update);
      const ready = updateCallbackDone.then(() => {});
      const finished = ready.then(() => wait(10));
      return { updateCallbackDone, ready, finished, skipTransition() {} };
    },
  });
}

function removeTransitions() {
  Object.defineProperty(document, 'startViewTransition', { configurable: true, value: undefined });
}

function spyRootAnimations() {
  return vi
    .spyOn(document.documentElement, 'animate')
    .mockImplementation(() => ({ cancel() {} }) as Animation);
}

const watchRootAnimations = () => vi.spyOn(document.documentElement, 'animate');

type Frames = readonly Record<string, string | number>[];

function framesFor(spy: ReturnType<typeof watchRootAnimations>, pseudoElement: string): Frames {
  const call = spy.mock.calls.find(
    ([, timing]) => typeof timing === 'object' && timing.pseudoElement === pseudoElement,
  );
  if (!call) throw new Error(`no animation on ${pseudoElement}`);
  return call[0] as unknown as Frames;
}

const axisOf = (frame: Record<string, string | number> | undefined, index: 0 | 1) =>
  Number.parseFloat(String(frame?.translate ?? '0 0').split(/\s+/)[index] ?? '0');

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
  Reflect.deleteProperty(document, 'startViewTransition');
  document.body.replaceChildren();
});

describe('viewTransition', () => {
  it('rejects with the error an update throws and leaves nothing unhandled', async () => {
    recordSounds();
    const result = await viewTransition(() => {
      throw new Error('boom');
    }).then(
      () => 'resolved',
      (error: unknown) => String(error),
    );
    await wait(300);
    expect(result).toBe('Error: boom');
  });

  it('runs both updates when a second call cuts the first short', async () => {
    recordSounds();
    const log: string[] = [];
    const first = viewTransition(async () => {
      await wait(50);
      log.push('first');
    });
    const second = viewTransition(() => {
      log.push('second');
    });
    const results = await Promise.allSettled([first, second]);
    await wait(300);
    expect([...log].sort()).toEqual(['first', 'second']);
    expect(results.map((result) => result.status)).toEqual(['fulfilled', 'fulfilled']);
  });
  it('push animates the new root in from the right and the old one left', async () => {
    recordSounds();
    stubTransitions();
    const spy = spyRootAnimations();
    await viewTransition(() => {}, { style: 'push' });
    expect(axisOf(framesFor(spy, newRoot)[0], 0)).toBeGreaterThan(0);
    expect(axisOf(framesFor(spy, oldRoot).at(-1), 0)).toBeLessThan(0);
  });

  it('pop mirrors push', async () => {
    recordSounds();
    stubTransitions();
    const spy = spyRootAnimations();
    await viewTransition(() => {}, { style: 'pop' });
    expect(axisOf(framesFor(spy, newRoot)[0], 0)).toBeLessThan(0);
    expect(axisOf(framesFor(spy, oldRoot).at(-1), 0)).toBeGreaterThan(0);
  });

  it('cover slides the new root up', async () => {
    recordSounds();
    stubTransitions();
    const spy = spyRootAnimations();
    await viewTransition(() => {}, { style: 'cover' });
    expect(axisOf(framesFor(spy, newRoot)[0], 1)).toBeGreaterThan(0);
    expect(axisOf(framesFor(spy, newRoot).at(-1), 1)).toBe(0);
  });

  it('reveal slides the old root down', async () => {
    recordSounds();
    stubTransitions();
    const spy = spyRootAnimations();
    await viewTransition(() => {}, { style: 'reveal' });
    expect(axisOf(framesFor(spy, oldRoot)[0], 1)).toBe(0);
    expect(axisOf(framesFor(spy, oldRoot).at(-1), 1)).toBeGreaterThan(0);
  });

  it.each<PageStyle>(['push', 'pop', 'cover', 'reveal', 'zoom'])(
    '%s keeps both pages opaque and unblended',
    async (style) => {
      recordSounds();
      stubTransitions();
      const spy = spyRootAnimations();
      await viewTransition(() => {}, { style });
      for (const frame of [...framesFor(spy, oldRoot), ...framesFor(spy, newRoot)]) {
        expect(frame).toMatchObject({ opacity: 1, mixBlendMode: 'normal' });
      }
    },
  );

  it('zoom clips the new root from the from element rect', async () => {
    recordSounds();
    stubTransitions();
    const spy = spyRootAnimations();
    const tile = document.createElement('div');
    tile.style.cssText = 'position:fixed;left:10px;top:20px;width:30px;height:40px';
    document.body.append(tile);
    await viewTransition(() => {}, { style: 'zoom', from: tile });
    const first = String(framesFor(spy, newRoot)[0]?.clipPath);
    expect(first.startsWith('inset(20px ')).toBe(true);
    expect(first).toContain(' 10px');
  });

  it('plays the cue each style names, with travel', async () => {
    const sounds = recordSounds();
    stubTransitions();
    spyRootAnimations();
    const styles: readonly PageStyle[] = ['push', 'pop', 'zoom', 'cover', 'reveal', 'crossfade'];
    for (const style of styles) await viewTransition(() => {}, { style });
    expect(sounds.calls.map((call) => [call.cue, call.travel])).toEqual([
      ['swoosh', 'left'],
      ['swoosh', 'right'],
      ['whoosh', undefined],
      ['swoosh', 'up'],
      ['swish', undefined],
      ['open', undefined],
    ]);
  });

  it('without the API every style falls back to the crossfade', async () => {
    recordSounds();
    removeTransitions();
    const spy = watchRootAnimations();
    const updates: string[] = [];
    await viewTransition(() => void updates.push('push'), { style: 'push' });
    expect(updates).toEqual(['push']);
    expect(
      spy.mock.calls.some(([, timing]) => typeof timing === 'object' && timing.pseudoElement),
    ).toBe(false);
  });

  it('reduced motion skips the styled animation and the motion cue', async () => {
    const sounds = recordSounds();
    reduceMotion();
    stubTransitions();
    const spy = watchRootAnimations();
    await viewTransition(() => {}, { style: 'push' });
    expect(
      spy.mock.calls.some(([, timing]) => typeof timing === 'object' && timing.pseudoElement),
    ).toBe(false);
    expect(sounds.heard()).not.toContain('swoosh');
  });

  it('a throwing update rejects and leaves no animations on the root', async () => {
    recordSounds();
    removeTransitions();
    const result = await viewTransition(
      () => {
        throw new Error('boom');
      },
      { style: 'push' },
    ).then(
      () => 'resolved',
      (error: unknown) => String(error),
    );
    expect(result).toBe('Error: boom');
    expect(document.documentElement.getAnimations()).toHaveLength(0);
  });
  it.skipIf(typeof document.startViewTransition !== 'function')(
    'a styled transition leaves nothing holding on the page afterwards',
    async () => {
      recordSounds();
      await viewTransition(() => {}, { style: 'push' });
      const held = document
        .getAnimations()
        .filter((animation) => (animation.effect as KeyframeEffect | null)?.pseudoElement);
      expect(held).toHaveLength(0);
    },
  );

  it('zoom measures the from element before the update removes it', async () => {
    recordSounds();
    stubTransitions();
    const spy = spyRootAnimations();
    const tile = document.createElement('div');
    tile.style.cssText = 'position:fixed;left:10px;top:20px;width:30px;height:40px';
    document.body.append(tile);
    await viewTransition(() => tile.remove(), { style: 'zoom', from: tile });
    expect(String(framesFor(spy, newRoot)[0]?.clipPath).startsWith('inset(20px ')).toBe(true);
  });
});
