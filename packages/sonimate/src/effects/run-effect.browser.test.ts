import { afterEach, describe, expect, it, vi } from 'vitest';
import { quick, recordSounds } from '../../test/record-sounds.ts';
import { heartbeat, nudge, pulse, wiggle } from './attention-effects.ts';
import { blurIn, dropIn, fadeUp, flipIn, reveal, slideInLeft } from './enter-effects.ts';
import { blurOut, collapse, fadeOut, flipOut } from './exit-effects.ts';
import { runEffect } from './run-effect.ts';

function tile(): HTMLDivElement {
  const element = document.createElement('div');
  element.style.width = '80px';
  element.style.height = '40px';
  document.body.append(element);
  return element;
}

function ownStyles(): void {
  const sheet = document.createElement('style');
  sheet.textContent =
    '.own-transform { transform: translate(-50%, -50%) } .own-filter { filter: drop-shadow(0px 2px 4px black) }';
  document.head.append(sheet);
}

ownStyles();

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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

describe('runEffect', () => {
  it('enter animates from its values and hands inline styles back', async () => {
    recordSounds();
    const element = tile();
    const run = runEffect(element, fadeUp);
    await wait(60);
    expect(Number(getComputedStyle(element).opacity)).toBeLessThan(1);
    await run.finished;
    expect(element.style.opacity).toBe('');
    expect(element.style.translate).toBe('');
    expect(getComputedStyle(element).opacity).toBe('1');
  });

  it('exit leaves the element at its values', async () => {
    recordSounds();
    const element = tile();
    await runEffect(element, fadeOut).finished;
    expect(getComputedStyle(element).opacity).toBe('0');
  });

  it('attention ends at rest with no inline values', async () => {
    recordSounds();
    const element = tile();
    await runEffect(element, pulse).finished;
    expect(element.style.scale).toBe('');
  });

  it('plays each sound at its offset with its travel', async () => {
    const sounds = recordSounds();
    const element = tile();
    const before = performance.now();
    runEffect(element, slideInLeft);
    runEffect(tile(), heartbeat);
    await sounds.settle(10);
    expect(sounds.calls.map((call) => [call.cue, call.travel])).toEqual([
      ['swipe', 'right'],
      ['thud', undefined],
      ['thud', undefined],
    ]);
    const [, first, second] = sounds.calls;
    expect((second?.atMs ?? 0) - (first?.atMs ?? 0)).toBeCloseTo(330, -1);
    expect(first?.atMs ?? 0).toBeGreaterThanOrEqual(before);
  });

  it('times dropIn landing after the start', async () => {
    const sounds = recordSounds();
    const before = performance.now();
    runEffect(tile(), dropIn);
    await sounds.settle(10);
    expect((sounds.calls[0]?.atMs ?? 0) - before).toBeGreaterThanOrEqual(150);
  });

  it('plays only sounds with motion false and only motion with sound false', async () => {
    const sounds = recordSounds();
    const quiet = tile();
    await runEffect(quiet, pulse, { motion: false }).finished;
    expect(sounds.heard()).toEqual(['tick']);
    const silent = tile();
    const run = runEffect(silent, pulse, { sound: false });
    await wait(80);
    expect(Number(getComputedStyle(silent).scale)).toBeGreaterThan(1);
    await run.finished;
    expect(sounds.heard()).toEqual(['tick']);
  });

  it('lets the transition option override the effect', async () => {
    recordSounds();
    const element = tile();
    const started = performance.now();
    await runEffect(element, fadeUp, { transition: quick }).finished;
    expect(performance.now() - started).toBeLessThan(200);
  });

  it('delays motion and sounds', async () => {
    const sounds = recordSounds();
    const element = tile();
    const before = performance.now();
    const run = runEffect(element, pulse, { delay: 0.15 });
    await wait(60);
    expect(element.style.scale).toBe('');
    expect((sounds.calls[0]?.atMs ?? 0) - before).toBeGreaterThanOrEqual(140);
    await run.finished;
  });

  it('under reduced motion fades enters, holds attention still and skips motion cues', async () => {
    reduceMotion();
    const sounds = recordSounds();
    const entering = tile();
    const started = performance.now();
    await runEffect(entering, slideInLeft).finished;
    expect(performance.now() - started).toBeLessThan(300);
    expect(entering.style.translate).toBe('');
    const still = tile();
    const run = runEffect(still, wiggle);
    await wait(40);
    expect(still.style.rotate).toBe('');
    await run.finished;
    await runEffect(tile(), nudge).finished;
    expect(sounds.heard()).toEqual(['tap']);
  });

  it('restarting an effect stops the previous run and ends at rest', async () => {
    recordSounds();
    const element = tile();
    runEffect(element, wiggle);
    await wait(50);
    await runEffect(element, wiggle).finished;
    await wait(20);
    expect(element.style.rotate).toBe('');
  });

  it('stop cancels sounds that have not played yet', async () => {
    const sounds = recordSounds();
    const run = runEffect(tile(), heartbeat);
    await wait(50);
    run.stop();
    expect(sounds.calls[1]?.aborted).toBe(true);
    await run.finished;
  });

  it.each([blurIn, flipIn, reveal])('enters $name from its rest values', async (effect) => {
    recordSounds();
    const element = tile();
    await runEffect(element, effect, { transition: quick }).finished;
    for (const key of Object.keys(effect.values))
      expect(element.style.getPropertyValue(key)).toBe('');
  });

  it.each([blurOut, flipOut])('exits $name from its rest values', async (effect) => {
    recordSounds();
    const element = tile();
    await runEffect(element, effect, { transition: quick }).finished;
    expect(getComputedStyle(element).opacity).toBe('0');
  });

  it('collapses to no height and restores overflow', async () => {
    recordSounds();
    const element = tile();
    element.style.overflow = 'auto';
    await runEffect(element, collapse, { transition: quick }).finished;
    expect(element.getBoundingClientRect().height).toBe(0);
    expect(element.style.overflow).toBe('auto');
  });
  it('an exit effect on an element with its own CSS transform runs instead of throwing', async () => {
    recordSounds();
    const element = tile();
    element.className = 'own-transform';
    const run = runEffect(element, flipOut, { transition: quick });
    await expect(run.finished).resolves.toBeUndefined();
  });

  it('an enter effect on an element with its own CSS filter still animates', async () => {
    recordSounds();
    const element = tile();
    element.className = 'own-filter';
    const run = runEffect(element, blurIn, { transition: { type: 'tween', duration: 0.3 } });
    await wait(50);
    expect(getComputedStyle(element).filter).toContain('blur');
    await run.finished;
    expect(getComputedStyle(element).filter).toContain('drop-shadow');
  });

  it('an enter effect with a delay stays hidden during the delay', async () => {
    recordSounds();
    const element = tile();
    const run = runEffect(element, fadeUp, { delay: 0.3 });
    await wait(60);
    expect(getComputedStyle(element).opacity).toBe('0');
    run.stop();
  });
});
