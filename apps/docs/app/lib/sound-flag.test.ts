import { describe, expect, it } from 'vitest';
import { soundOn } from './sound-flag.ts';

describe('soundOn', () => {
  it('plays unless the demo has a sound switch that is off', () => {
    expect(soundOn({})).toBe(true);
    expect(soundOn({ sound: true })).toBe(true);
    expect(soundOn({ sound: false })).toBe(false);
  });
});
