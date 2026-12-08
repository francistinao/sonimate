import { describe, expect, it } from 'vitest';
import { bandEnergy } from '../../test/spectrum.ts';
import { renderCue } from '../sources/cue.ts';
import { soft } from './soft.ts';
import type { CueName } from './types.ts';

const sampleRate = 48000;
const cueNames: readonly CueName[] = [
  'tap',
  'press',
  'release',
  'toggleOn',
  'toggleOff',
  'open',
  'close',
  'notify',
  'success',
  'error',
  'detent',
  'drop',
  'tick',
];
const longer = new Set<CueName>(['notify', 'success', 'error']);

const render = (name: CueName) =>
  renderCue(soft.cues[name].strikes, { id: name, variant: 0, sampleRate });

const dominantHz = (samples: Float32Array) => {
  let best = 0;
  let bestEnergy = 0;
  for (let hz = 100; hz < 2700; hz += 25) {
    const energy = bandEnergy(samples, sampleRate, hz, hz + 25);
    if (energy > bestEnergy) {
      bestEnergy = energy;
      best = hz;
    }
  }
  return best;
};

describe('soft palette', () => {
  it.each(cueNames)('%s is short, rate-limited and simple', (name) => {
    const cue = soft.cues[name];
    expect(render(name).length / sampleRate).toBeLessThan(longer.has(name) ? 0.6 : 0.3);
    expect(cue.cooldownMs).toBeGreaterThanOrEqual(20);
    expect(cue.strikes.length).toBeGreaterThan(0);
    expect(cue.strikes.length).toBeLessThanOrEqual(2);
  });

  it('pitches toggle on above toggle off', () => {
    expect(dominantHz(render('toggleOn'))).toBeGreaterThan(dominantHz(render('toggleOff')));
  });

  it('gives press and release different sounds', () => {
    expect(render('press')).not.toEqual(render('release'));
  });

  it('files notify as a notification', () => {
    expect(soft.cues.notify.category).toBe('notification');
  });
});
