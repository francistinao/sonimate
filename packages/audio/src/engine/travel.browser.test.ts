import { describe, expect, it } from 'vitest';
import { soft } from '../palette/soft.ts';
import type { Palette } from '../palette/types.ts';
import type { PlayOptions } from './create-audio.ts';
import { createAudio } from './create-audio.ts';

const rate = 48000;
const sweepSeconds = 0.4;

const palette: Palette = {
  ...soft,
  cues: {
    ...soft.cues,
    tap: {
      strikes: [
        {
          kind: 'sweep',
          atSeconds: 0,
          durationSeconds: sweepSeconds,
          fromHz: 1600,
          toHz: 1600,
          q: 1,
          peakAt: 0.5,
        },
      ],
      category: 'motion',
      cooldownMs: 0,
      maxVoices: 4,
    },
  },
};

const energy = (samples: Float32Array, from: number, to: number) =>
  samples.subarray(Math.round(from * rate), Math.round(to * rate)).reduce((s, x) => s + x * x, 0);

async function render(options: PlayOptions) {
  const context = new OfflineAudioContext(2, rate, rate);
  const audio = createAudio({ context: () => context, palette });
  await audio.play('tap', options);
  const buffer = await context.startRendering();
  return { left: buffer.getChannelData(0), right: buffer.getChannelData(1) };
}

const head = [0.08, 0.16] as const;
const tail = [0.26, 0.34] as const;

describe('pan travel', () => {
  it('travel right moves the sound from left to right', async () => {
    const { left, right } = await render({ travel: 'right' });
    expect(energy(left, ...head)).toBeGreaterThan(energy(right, ...head));
    expect(energy(right, ...tail)).toBeGreaterThan(energy(left, ...tail));
  });

  it('travel left is the mirror', async () => {
    const { left, right } = await render({ travel: 'left' });
    expect(energy(right, ...head)).toBeGreaterThan(energy(left, ...head));
    expect(energy(left, ...tail)).toBeGreaterThan(energy(right, ...tail));
  });

  it('no travel keeps a static pan', async () => {
    const { left, right } = await render({});
    const ratio = (range: readonly [number, number]) =>
      energy(left, ...range) / energy(right, ...range);
    expect(ratio(head)).toBeCloseTo(ratio(tail), 1);
  });

  it('travel up opens the low-pass over the cue and down closes it', async () => {
    const up = await render({ travel: 'up' });
    const down = await render({ travel: 'down' });
    expect(energy(down.left, ...head)).toBeGreaterThan(energy(up.left, ...head));
    expect(energy(up.left, ...tail)).toBeGreaterThan(energy(down.left, ...tail));
  });

  it('categoryOf reports the palette category', () => {
    const audio = createAudio({ context: () => new OfflineAudioContext(2, rate, rate) });
    expect(audio.categoryOf('notify')).toBe('notification');
    expect(audio.categoryOf('tap')).toBe('feedback');
  });
});
