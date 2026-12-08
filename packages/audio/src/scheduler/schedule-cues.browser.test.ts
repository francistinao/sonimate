import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAudio } from '../engine/create-audio.ts';
import { scheduleCues } from './schedule-cues.ts';

const sampleRate = 48000;

afterEach(() => {
  vi.restoreAllMocks();
});

const firstSound = (buffer: AudioBuffer) => {
  const channel = buffer.getChannelData(0);
  return channel.findIndex((sample) => Math.abs(sample) > 1e-4);
};

describe('scheduleCues', () => {
  it('starts a cue within 1 ms of its time on the audio clock', async () => {
    vi.spyOn(performance, 'now').mockReturnValue(1000);
    const context = new OfflineAudioContext(2, sampleRate, sampleRate);
    const audio = createAudio({ context: () => context });
    scheduleCues(audio, [{ cue: 'tap', atMs: 1250 }]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const rendered = await context.startRendering();
    const index = firstSound(rendered);
    expect(index).toBeGreaterThanOrEqual(12000);
    expect(index).toBeLessThanOrEqual(12048);
  });

  it('leaves nothing behind when cancelled before it plays', async () => {
    vi.spyOn(performance, 'now').mockReturnValue(1000);
    const context = new OfflineAudioContext(2, sampleRate, sampleRate);
    const audio = createAudio({ context: () => context });
    const cancel = scheduleCues(audio, [
      { cue: 'tap', atMs: 1250 },
      { cue: 'tick', atMs: 1400 },
    ]);
    cancel();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const rendered = await context.startRendering();
    expect(firstSound(rendered)).toBe(-1);
  });
});
