import { describe, expect, it } from 'vitest';
import { configureAudio, followLive, onSound } from './default-engine.ts';
import type { SoundEvent } from './engine/sound-event.ts';

const levels = (events: readonly SoundEvent[]) =>
  events.flatMap((event) => (event.kind === 'level' ? [event.level] : []));

describe('onSound on the shared engine', () => {
  it('hears sounds when subscribed before configureAudio', () => {
    const events: SoundEvent[] = [];
    const early = onSound((event) => events.push(event));
    const dropped: SoundEvent[] = [];
    onSound((event) => dropped.push(event))();
    configureAudio();
    followLive('friction').set(0.5);
    early();
    expect(levels(events)).toEqual([0.5]);
    expect(dropped).toHaveLength(0);
  });

  it('hears sounds when subscribed after configureAudio, until unsubscribed', () => {
    configureAudio();
    const events: SoundEvent[] = [];
    const stop = onSound((event) => events.push(event));
    const friction = followLive('friction');
    friction.set(0.25);
    stop();
    friction.set(0.75);
    expect(levels(events)).toEqual([0.25]);
  });
});
