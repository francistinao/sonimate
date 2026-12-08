import { describe, expect, it } from 'vitest';
import { readOptions } from './read-options.ts';

describe('readOptions', () => {
  it('reads sound, motion and transition from data attributes', () => {
    expect(
      readOptions({
        sonimateSound: 'false',
        sonimateMotion: 'false',
        sonimateTransition: 'bouncy',
      }),
    ).toEqual({ sound: false, motion: false, transition: 'bouncy' });
  });

  it('ignores unknown values', () => {
    expect(readOptions({ sonimateSound: 'no', sonimateTransition: 'wobbly' })).toEqual({});
  });
});
