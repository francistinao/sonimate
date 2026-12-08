import { animate, createFrameLoop, createManualClock } from '@sonimate/core';
import { describe, expect, it } from 'vitest';
import { configureAudio, followLive, play } from './default-engine.ts';
import './augment.ts';

describe('default engine', () => {
  it('stays silent until configured', async () => {
    expect(await play('tap')).toBeNull();
    expect(() => followLive('friction').set(1)).not.toThrow();
  });

  it('is created once and binds sounds once', async () => {
    const first = configureAudio({ volume: 0.8 });
    const second = configureAudio({ volume: 0.5 });
    expect(second).toBe(first);
    const cues: string[] = [];
    first.play = async (cue) => {
      cues.push(cue);
      return null;
    };
    const loop = createFrameLoop(createManualClock());
    animate({ x: 0 }, { x: 1 }, { loop, sound: { start: 'press' } });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(cues).toEqual(['press']);
  });

  it('arms unlocking when configured', () => {
    const engine = configureAudio();
    document.dispatchEvent(new PointerEvent('pointerdown'));
    expect(engine.context).not.toBeNull();
  });
});
