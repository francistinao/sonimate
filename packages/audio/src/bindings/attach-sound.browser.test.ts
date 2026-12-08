import {
  animate,
  createFrameLoop,
  createManualClock,
  type MotionStartEvent,
  motionEvents,
  spring,
  springPresets,
} from '@sonimate/core';
import { afterEach, describe, expect, it } from 'vitest';
import { type AudioEngine, createAudio, type Voice } from '../engine/create-audio.ts';
import { attachSound } from './attach-sound.ts';
import '../augment.ts';

interface Call {
  cue: string;
  atMs: number | undefined;
  element: Element | undefined;
  gainDb: number;
  voice: Voice | null;
  aborted: boolean;
}

function recording(engine: AudioEngine) {
  const calls: Call[] = [];
  const follows: { aborted: boolean }[] = [];
  const wrapped: AudioEngine = {
    async play(cue, options) {
      const call: Call = {
        cue,
        atMs: options?.atMs,
        element: options?.element,
        gainDb: options?.gainDb ?? 0,
        voice: null,
        aborted: false,
      };
      calls.push(call);
      options?.signal?.addEventListener('abort', () => {
        call.aborted = true;
      });
      call.voice = await engine.play(cue, options);
      return call.voice;
    },
    playCue: (id, strikes, options) => engine.playCue(id, strikes, options),
    categoryOf: (cue) => engine.categoryOf(cue),
    followLive: (name, options) => engine.followLive(name, options),
    follow(name, options) {
      const entry = { aborted: false };
      follows.push(entry);
      options.signal?.addEventListener('abort', () => {
        entry.aborted = true;
      });
      return engine.follow(name, options);
    },
    configure: (options) => engine.configure(options),
    unlockOnFirstGesture: (target) => engine.unlockOnFirstGesture(target),
    onSound: (listener) => engine.onSound(listener),
    get activeVoices() {
      return engine.activeVoices;
    },
    get context() {
      return engine.context;
    },
    dispose: () => engine.dispose(),
  };
  const live = () => calls.filter((call) => call.voice !== null && !call.aborted);
  return { engine: wrapped, calls, follows, live };
}

const settled = () => new Promise((resolve) => setTimeout(resolve, 0));

function setup() {
  const clock = createManualClock(1000);
  const loop = createFrameLoop(clock);
  const audio = recording(createAudio({ context: () => new OfflineAudioContext(2, 48000, 48000) }));
  const detach = attachSound(audio.engine);
  const starts: MotionStartEvent[] = [];
  const off = motionEvents().on('start', (event) => starts.push(event));
  cleanups.push(detach, off);
  return { clock, loop, audio, starts };
}

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

describe('attachSound', () => {
  it('schedules start and settle at their predicted times', async () => {
    const { loop, audio, starts } = setup();
    animate(
      { x: 0 },
      { x: [0, 100] },
      { loop, transition: 'snappy', sound: { start: 'press', settle: 'tap' } },
    );
    await settled();
    const [event] = starts;
    const durationMs = spring({ from: 0, to: 100, ...springPresets.snappy }).durationSeconds * 1000;
    expect(audio.live().map((call) => call.cue)).toEqual(['press', 'tap']);
    expect(Math.abs((audio.calls[0]?.atMs ?? 0) - (event?.startTimeMs ?? -1))).toBeLessThan(1);
    expect(
      Math.abs((audio.calls[1]?.atMs ?? 0) - ((event?.startTimeMs ?? 0) + durationMs)),
    ).toBeLessThan(1);
  });

  it('keeps only the last settle after five retargets in one frame', async () => {
    const { loop, audio } = setup();
    const target = { x: 0 };
    for (let index = 1; index <= 5; index++) {
      animate(target, { x: index * 100 }, { loop, sound: { settle: 'tap' } });
    }
    await settled();
    expect(audio.live().filter((call) => call.cue === 'tap')).toHaveLength(1);
    expect(audio.calls.filter((call) => call.aborted)).toHaveLength(4);
  });

  it('cancels the settle sound when stopped early', async () => {
    const { clock, loop, audio } = setup();
    const controls = animate({ x: 0 }, { x: 100 }, { loop, sound: { settle: 'tap' } });
    clock.advance(16);
    controls.stop();
    await settled();
    expect(audio.live()).toHaveLength(0);
  });

  it('strikes once per overshoot with fading gain', async () => {
    const { loop, audio, starts } = setup();
    animate({ x: 0 }, { x: 100 }, { loop, transition: 'bouncy', sound: { impact: 'tick' } });
    await settled();
    const ticks = audio.live().filter((call) => call.cue === 'tick');
    expect(ticks.length).toBe(starts[0]?.peaks.length);
    expect(ticks.length).toBeGreaterThan(0);
    for (let index = 1; index < ticks.length; index++) {
      expect(ticks[index]?.gainDb ?? 0).toBeLessThanOrEqual(ticks[index - 1]?.gainDb ?? 0);
    }
    expect(ticks.every((call) => call.gainDb <= 0)).toBe(true);
  });

  it('plays a follow sound unless motion is reduced', async () => {
    const { loop, audio } = setup();
    animate(
      { x: 0 },
      { x: 100 },
      { loop, sound: { follow: { sound: 'friction' }, settle: 'drop' } },
    );
    animate(
      { y: 0 },
      { y: 100 },
      { loop, reducedMotion: 'always', sound: { follow: { sound: 'friction' }, settle: 'tap' } },
    );
    await settled();
    expect(audio.follows).toHaveLength(1);
    expect(
      audio
        .live()
        .map((call) => call.cue)
        .sort(),
    ).toEqual(['drop', 'tap']);
  });

  it('drops pending sounds while paused', async () => {
    const { loop, audio } = setup();
    const controls = animate({ x: 0 }, { x: 100 }, { loop, sound: { settle: 'tap' } });
    await settled();
    controls.pause();
    await settled();
    expect(audio.live()).toEqual([]);
  });

  it('reschedules the remaining sounds when resumed at a new speed', async () => {
    const { clock, loop, audio, starts } = setup();
    const controls = animate({ x: 0 }, { x: 100 }, { loop, sound: { settle: 'tap' } });
    await settled();
    const durationMs = (starts[0]?.durationSeconds ?? 0) * 1000;
    clock.advance(100);
    controls.pause();
    clock.advance(1000);
    controls.speed = 2;
    controls.play();
    await settled();
    const [settle] = audio.live();
    expect(settle?.cue).toBe('tap');
    expect(Math.abs((settle?.atMs ?? 0) - (2100 + (durationMs - 100) / 2))).toBeLessThan(1);
  });

  it('stays quiet with sound turned off', async () => {
    const { loop, audio } = setup();
    animate({ x: 0 }, { x: 100 }, { loop, sound: false });
    await settled();
    expect(audio.calls).toHaveLength(0);
  });

  it('places animation sounds at their element', async () => {
    const { loop, audio } = setup();
    const element = document.createElement('div');
    document.body.append(element);
    animate(element, { opacity: [0, 1] }, { loop, sound: { start: 'tap' } });
    await settled();
    expect(audio.calls[0]?.element).toBe(element);
    element.remove();
  });

  it('times progress cues on the axis that moves', async () => {
    const { loop, audio } = setup();
    animate(
      { translate: '0px 0px' },
      { translate: '0px 100px' },
      { loop, sound: { at: [{ progress: 0.5, cue: 'tick' }] } },
    );
    await settled();
    expect(audio.live().map((call) => call.cue)).toEqual(['tick']);
  });
});
