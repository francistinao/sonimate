import { afterEach, describe, expect, it } from 'vitest';
import { createAudio } from '../engine/create-audio.ts';

afterEach(() => {
  document.body.replaceChildren();
});

const energy = (samples: Float32Array) => samples.reduce((sum, x) => sum + x * x, 0);

describe('stereo placement', () => {
  it('places a sound for a left-edge element in the left channel', async () => {
    const element = document.createElement('div');
    element.style.cssText = 'position: fixed; left: 0; top: 0; width: 8px; height: 8px;';
    document.body.append(element);
    const context = new OfflineAudioContext(2, 24000, 48000);
    const audio = createAudio({ context: () => context });
    expect(await audio.play('tap', { element })).not.toBeNull();
    const rendered = await context.startRendering();
    const left = energy(rendered.getChannelData(0));
    const right = energy(rendered.getChannelData(1));
    expect(left).toBeGreaterThan(1.5 * right);
  });
});
