import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAudio } from './create-audio.ts';
import type { SoundEvent } from './sound-event.ts';

const offline = () => new OfflineAudioContext(2, 24000, 48000);

afterEach(() => {
  vi.restoreAllMocks();
});

function listen() {
  const audio = createAudio({ context: offline });
  const events: SoundEvent[] = [];
  const stop = audio.onSound((event) => events.push(event));
  return { audio, events, stop };
}

const cueEvents = (events: readonly SoundEvent[]) =>
  events.flatMap((event) => (event.kind === 'cue' ? [event] : []));

const peak = (samples: Float32Array) => samples.reduce((max, x) => Math.max(max, Math.abs(x)), 0);

describe('onSound', () => {
  it('reports a played cue with the samples it plays', async () => {
    const { audio, events } = listen();
    const element = document.createElement('button');
    await audio.play('tap', { element });
    const [event] = cueEvents(events);
    expect(events).toHaveLength(1);
    expect(event?.cue).toBe('tap');
    expect(event?.element).toBe(element);
    expect(event?.sampleRate).toBe(48000);
    expect(event?.samples.length).toBeGreaterThan(0);
    expect(event?.duration).toBeCloseTo((event?.samples.length ?? 0) / 48000, 6);
  });

  it('reports the gain it played at', async () => {
    const loud = listen();
    const quiet = listen();
    await loud.audio.play('tap', { variant: 0, gainDb: 0 });
    await quiet.audio.play('tap', { variant: 0, gainDb: -6 });
    const [full] = cueEvents(loud.events);
    const [reduced] = cueEvents(quiet.events);
    if (!full || !reduced) throw new Error('missing events');
    expect(peak(reduced.samples) / peak(full.samples)).toBeCloseTo(10 ** (-6 / 20), 2);
  });

  it('reports pitch as a faster sample rate', async () => {
    const normal = listen();
    const raised = listen();
    await normal.audio.play('tap', { variant: 0 });
    await raised.audio.play('tap', { variant: 0, pitch: 2 });
    const [one] = cueEvents(normal.events);
    const [two] = cueEvents(raised.events);
    expect(two?.sampleRate).toBe(96000);
    expect(two?.duration).toBeCloseTo((one?.duration ?? 0) / 2, 6);
  });

  it('reports startTime on the page clock', async () => {
    const { audio, events } = listen();
    const before = performance.now();
    await audio.play('tap');
    const after = performance.now();
    const [event] = cueEvents(events);
    expect(event?.startTime).toBeGreaterThanOrEqual(before);
    expect(event?.startTime).toBeLessThanOrEqual(after);
  });

  it('does not report skipped sounds', async () => {
    const { audio, events } = listen();
    audio.configure({ muted: true });
    await audio.play('tap');
    expect(events).toHaveLength(0);
    audio.configure({ muted: false });
    const atMs = performance.now();
    await audio.play('tap', { atMs });
    await audio.play('tap', { atMs });
    expect(events).toHaveLength(1);
  });

  it('stops reporting after unsubscribe', async () => {
    const { audio, events, stop } = listen();
    stop();
    await audio.play('tap');
    expect(events).toHaveLength(0);
  });

  it('keeps playing when a listener throws', async () => {
    const rethrow = vi.spyOn(globalThis, 'queueMicrotask').mockImplementation(() => {});
    const audio = createAudio({ context: offline });
    const events: SoundEvent[] = [];
    audio.onSound(() => {
      throw new Error('listener broke');
    });
    audio.onSound((event) => events.push(event));
    const voice = await audio.play('tap');
    expect(voice).not.toBeNull();
    expect(events).toHaveLength(1);
    expect(rethrow).toHaveBeenCalledTimes(1);
  });

  it('reports live follow levels and a zero on stop', () => {
    const { audio, events } = listen();
    const element = document.createElement('div');
    const friction = audio.followLive('friction', { element });
    friction.set(0.5);
    friction.set(2);
    friction.stop();
    friction.set(1);
    expect(events.map((event) => event.kind)).toEqual(['level', 'level', 'level']);
    expect(events.map((event) => (event.kind === 'level' ? event.level : null))).toEqual([
      0.5, 1, 0,
    ]);
    expect(events.every((event) => event.kind === 'level' && event.element === element)).toBe(true);
  });

  it('reports a scheduled follow with its levels', async () => {
    const { audio, events } = listen();
    await audio.follow('friction', {
      atMs: performance.now(),
      durationSeconds: 0.2,
      levels: [0, 1, 0],
    });
    expect(events).toHaveLength(1);
    const [event] = events;
    expect(event?.kind).toBe('follow');
    if (event?.kind !== 'follow') return;
    expect(event.sound).toBe('friction');
    expect(event.levels).toEqual([0, 1, 0]);
    expect(event.duration).toBe(0.2);
  });

  it('reports an aborted follow as level zero', async () => {
    const { audio, events } = listen();
    const controller = new AbortController();
    await audio.follow('friction', {
      atMs: performance.now(),
      durationSeconds: 0.2,
      levels: [0, 1, 0],
      signal: controller.signal,
    });
    controller.abort();
    expect(events.map((event) => event.kind)).toEqual(['follow', 'level']);
    const last = events[1];
    expect(last?.kind === 'level' ? last.level : null).toBe(0);
  });

  it('does no extra work without listeners', async () => {
    const read = vi.spyOn(AudioBuffer.prototype, 'getChannelData');
    await createAudio({ context: offline }).play('tap');
    expect(read).not.toHaveBeenCalled();
  });
});
