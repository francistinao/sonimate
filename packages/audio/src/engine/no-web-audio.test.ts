import { describe, expect, it } from 'vitest';
import { createAudio } from './create-audio.ts';

describe('createAudio without Web Audio', () => {
  it('stays silent instead of throwing', async () => {
    expect(typeof AudioContext).toBe('undefined');
    const audio = createAudio();

    await expect(audio.play('tap')).resolves.toBeNull();
    await expect(
      audio.follow('friction', { atMs: 0, durationSeconds: 0.2, levels: [0, 1] }),
    ).resolves.toBe(false);
    expect(() => audio.followLive('friction').set(0.5)).not.toThrow();
    expect(audio.context).toBeNull();
  });

  it('ignores the first gesture', () => {
    const target = new EventTarget();
    const audio = createAudio();
    audio.unlockOnFirstGesture(target);

    target.dispatchEvent(new Event('pointerdown'));

    expect(audio.context).toBeNull();
  });
});
