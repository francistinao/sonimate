import { afterEach, describe, expect, it, vi } from 'vitest';
import { cueNames } from '../palette/cue-names.ts';
import { soft } from '../palette/soft.ts';
import type { CueName, Palette, PaletteCue } from '../palette/types.ts';
import { materials } from '../sources/materials.ts';
import { createAudio } from './create-audio.ts';

const offline = () => new OfflineAudioContext(2, 48000, 48000);

const relaxed = (palette: Palette): Palette => {
  const cues: Record<CueName, PaletteCue> = { ...palette.cues };
  for (const name of cueNames) cues[name] = { ...cues[name], cooldownMs: 0, maxVoices: 100 };
  return { ...palette, cues };
};

const unlimited = relaxed(soft);

afterEach(() => {
  vi.restoreAllMocks();
});

const windowEnergy = (samples: Float32Array, fromSeconds: number, toSeconds: number) =>
  samples
    .subarray(Math.round(fromSeconds * 48000), Math.round(toSeconds * 48000))
    .reduce((sum, x) => sum + x * x, 0);

describe('audio engine', () => {
  it('renders with the palette material overrides', async () => {
    const tail = async (palette: Palette) => {
      const context = new OfflineAudioContext(1, 48000, 48000);
      await createAudio({ context: () => context, palette }).play('tick');
      const samples = (await context.startRendering()).getChannelData(0);
      return samples.findLastIndex((sample) => Math.abs(sample) > 1e-4);
    };
    const tick = soft.cues.tick.strikes[0];
    const material = tick && 'material' in tick ? tick.material : 'tick';
    const short: Palette = {
      ...soft,
      name: 'short',
      materials: { [material]: { ...materials[material], tailSeconds: 0.02 } },
    };
    expect(await tail(short)).toBeLessThan(await tail(soft));
  });

  it('skips sounds while the context is not running and never plays them later', async () => {
    const context = new AudioContext();
    const suspended = context.suspend();
    if (context.state === 'running') await suspended;
    const audio = createAudio({ context: () => context });
    expect(await audio.play('tap')).toBeNull();
    context.resume().catch(() => {});
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(audio.activeVoices).toBe(0);
    await audio.dispose();
  });

  it('plays into an offline context', async () => {
    const audio = createAudio({ context: offline });
    const voice = await audio.play('tap');
    expect(voice?.cue).toBe('tap');
    expect(audio.activeVoices).toBe(1);
  });

  it('stays silent when muted or at zero volume', async () => {
    expect(await createAudio({ context: offline, muted: true }).play('tap')).toBeNull();
    expect(await createAudio({ context: offline, volume: 0 }).play('tap')).toBeNull();
  });

  it('caps voices per cue and overall', async () => {
    const perCue = createAudio({
      context: offline,
      palette: {
        ...unlimited,
        cues: { ...unlimited.cues, tick: { ...unlimited.cues.tick, maxVoices: 6 } },
      },
    });
    for (let index = 0; index < 20; index++) {
      await perCue.play('tick');
      expect(perCue.activeVoices).toBeLessThanOrEqual(6);
    }
    const overall = createAudio({ context: offline, palette: unlimited });
    for (let index = 0; index < 20; index++) {
      await overall.play('tick');
      expect(overall.activeVoices).toBeLessThanOrEqual(16);
    }
    expect(overall.activeVoices).toBe(16);
  });

  it('respects a cue cooldown', async () => {
    const audio = createAudio({ context: offline });
    expect(await audio.play('tap')).not.toBeNull();
    expect(await audio.play('tap')).toBeNull();
  });

  it('mutes a whole category', async () => {
    const audio = createAudio({ context: offline, categories: { notification: 0 } });
    expect(await audio.play('notify')).toBeNull();
    expect(await audio.play('tap')).not.toBeNull();
  });

  it('keeps the mix under full scale', async () => {
    const context = offline();
    const audio = createAudio({ context: () => context, palette: unlimited });
    for (const cue of ['tap', 'press', 'toggleOn', 'notify', 'drop', 'success'] as const) {
      await audio.play(cue);
      await audio.play(cue);
    }
    const rendered = await context.startRendering();
    let peak = 0;
    for (let channel = 0; channel < rendered.numberOfChannels; channel++) {
      for (const sample of rendered.getChannelData(channel))
        peak = Math.max(peak, Math.abs(sample));
    }
    expect(peak).toBeGreaterThan(0);
    expect(peak).toBeLessThanOrEqual(1);
  });

  it('cycles through four variants', async () => {
    const audio = createAudio({ context: offline, palette: unlimited });
    const order: number[] = [];
    for (let index = 0; index < 5; index++) order.push((await audio.play('tap'))?.variant ?? -1);
    expect(order).toEqual([0, 1, 2, 3, 0]);
  });

  it('plays a requested variant without moving the rotation', async () => {
    const audio = createAudio({ context: offline, palette: unlimited });
    expect((await audio.play('tap', { variant: 2 }))?.variant).toBe(2);
    expect((await audio.play('tap'))?.variant).toBe(0);
  });

  it('lets every scheduled strike sound when they do not overlap', async () => {
    vi.spyOn(performance, 'now').mockReturnValue(1000);
    const context = offline();
    const capped: Palette = {
      ...unlimited,
      cues: { ...unlimited.cues, drop: { ...unlimited.cues.drop, maxVoices: 2 } },
    };
    const audio = createAudio({ context: () => context, palette: capped });
    for (const atMs of [1100, 1300, 1500, 1700]) await audio.play('drop', { atMs });
    const channel = (await context.startRendering()).getChannelData(0);
    for (const at of [0.1, 0.3, 0.5, 0.7]) {
      expect(windowEnergy(channel, at - 0.01, at + 0.05)).toBeGreaterThan(1e-4);
    }
  });

  it('frees the cooldown slots of a cancelled batch', async () => {
    vi.spyOn(performance, 'now').mockReturnValue(1000);
    const audio = createAudio({ context: offline });
    const controller = new AbortController();
    for (const atMs of [1150, 1300, 1450]) {
      void audio.play('drop', { atMs, signal: controller.signal });
    }
    controller.abort();
    const voices = await Promise.all(
      [1280, 1430, 1580].map((atMs) => audio.play('drop', { atMs })),
    );
    expect(voices.every((voice) => voice !== null)).toBe(true);
  });
});

describe('custom cues', () => {
  it('plays the strikes it is handed under their own id', async () => {
    const context = offline();
    const audio = createAudio({ context: () => context });
    const voice = await audio.playCue('icon:check', [
      { material: 'tick', atSeconds: 0 },
      { material: 'tick', atSeconds: 0.3 },
    ]);
    expect(voice?.cue).toBe('icon:check');
    const channel = (await context.startRendering()).getChannelData(0);
    const second = windowEnergy(channel, 0.3, 0.33);
    expect(windowEnergy(channel, 0, 0.03)).toBeGreaterThan(1e-4);
    expect(second).toBeGreaterThan(windowEnergy(channel, 0.2, 0.23) * 10);
  });

  it('stays silent when muted', async () => {
    const audio = createAudio({ context: offline, muted: true });
    expect(await audio.playCue('icon:check', [{ material: 'tick', atSeconds: 0 }])).toBeNull();
  });
});

describe('custom cue identity', () => {
  it('renders new strikes when an id is reused with different strikes', async () => {
    const context = offline();
    const audio = createAudio({ context: () => context });
    await audio.playCue('icon:reused', [{ material: 'tick', atSeconds: 0 }], { variant: 0 });
    await audio.playCue('icon:reused', [{ material: 'tick', atSeconds: 0.3 }], { variant: 0 });
    const channel = (await context.startRendering()).getChannelData(0);
    expect(windowEnergy(channel, 0.3, 0.33)).toBeGreaterThan(1e-4);
  });

  it('reports an unknown palette cue as a rejection, not a throw', async () => {
    const audio = createAudio({ context: offline });
    let result: unknown = null;
    expect(() => {
      result = Reflect.apply(audio.play, audio, ['nope']);
    }).not.toThrow();
    await expect(Promise.resolve(result)).rejects.toThrow();
  });
});
