import { describe, expect, it } from 'vitest';
import { createAudio } from './create-audio.ts';

const sampleRate = 48000;

async function render(drive: (audio: ReturnType<typeof createAudio>) => void) {
  const context = new OfflineAudioContext(2, sampleRate / 2, sampleRate);
  const audio = createAudio({ context: () => context });
  drive(audio);
  const buffer = await context.startRendering();
  const samples = buffer.getChannelData(0);
  return (from: number, to: number) =>
    samples
      .subarray(Math.round(from * sampleRate), Math.round(to * sampleRate))
      .reduce((sum, x) => sum + x * x, 0);
}

describe('followLive', () => {
  it('sounds while its level is up', async () => {
    const energy = await render((audio) => audio.followLive('friction').set(1));
    expect(energy(0.1, 0.4)).toBeGreaterThan(1);
  });

  it('stays silent at level zero', async () => {
    const energy = await render((audio) => audio.followLive('friction').set(0));
    expect(energy(0.1, 0.4)).toBeLessThan(1e-6);
  });

  it('fades out when stopped', async () => {
    const energy = await render((audio) => {
      const friction = audio.followLive('friction');
      friction.set(1);
      friction.stop();
    });
    expect(energy(0.05, 0.4)).toBeLessThan(1e-6);
  });

  it('does nothing when muted', async () => {
    const energy = await render((audio) => {
      audio.configure({ muted: true });
      audio.followLive('friction').set(1);
    });
    expect(energy(0, 0.4)).toBe(0);
  });
});
