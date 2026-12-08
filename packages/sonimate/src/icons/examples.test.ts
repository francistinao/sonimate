import { isSweep, materials, type Strike } from '@sonimate/audio';
import { describe, expect, it } from 'vitest';
import * as examples from './examples.ts';

const all = Object.entries(examples);

const strikesOf = (events: (typeof examples)['bell']['strikes']) =>
  events.filter((event): event is Strike => !isSweep(event));

describe('example choreographies', () => {
  it('ships bell, heart, check, trash, send and bookmark', () => {
    expect(all.map(([name]) => name).sort()).toEqual(
      ['bell', 'bookmark', 'check', 'heart', 'send', 'trash'].sort(),
    );
  });

  it.each(all)('%s strikes known materials inside its duration', (_, choreography) => {
    expect(Object.keys(choreography.parts).length).toBeGreaterThan(0);
    expect(choreography.strikes.length).toBeGreaterThan(0);
    for (const strike of strikesOf(choreography.strikes)) {
      expect(Object.hasOwn(materials, strike.material)).toBe(true);
      expect(strike.atSeconds).toBeGreaterThanOrEqual(0);
      expect(strike.atSeconds).toBeLessThan(choreography.duration);
    }
  });

  it('gives every choreography its own sound id', () => {
    const names = all.map(([, choreography]) => choreography.name);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe('example strike ranges', () => {
  it.each(all)('%s rings nothing above 2.7 kHz', (_, choreography) => {
    for (const strike of strikesOf(choreography.strikes)) {
      const top = Math.max(...materials[strike.material].modes.map((mode) => mode.hz));
      expect(top * (strike.pitch ?? 1)).toBeLessThanOrEqual(2700);
    }
  });
});
