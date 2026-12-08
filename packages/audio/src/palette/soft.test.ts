import { describe, expect, it } from 'vitest';
import { bandEnergy } from '../../test/spectrum.ts';
import { isSweep, renderCue } from '../sources/cue.ts';
import { cueNames } from './cue-names.ts';
import { soft } from './soft.ts';
import type { CueName } from './types.ts';

const sampleRate = 48000;
const longer = new Set<CueName>(['notify', 'success', 'error', 'complete']);
const classicCues: readonly CueName[] = [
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
  'complete',
  'count',
];
const laterCues: readonly CueName[] = ['hover'];
const newCues = cueNames.filter((name) => !classicCues.includes(name) && !laterCues.includes(name));
const sweepCues: readonly CueName[] = ['swoosh', 'swish', 'swipe', 'whoosh'];

const rms = (samples: Float32Array) =>
  Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length);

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
  it.each(classicCues)('%s is short, rate-limited and simple', (name) => {
    const cue = soft.cues[name];
    expect(render(name).length / sampleRate).toBeLessThan(longer.has(name) ? 0.6 : 0.3);
    expect(cue.cooldownMs).toBeGreaterThanOrEqual(20);
    expect(cue.strikes.length).toBeGreaterThan(0);
    expect(cue.strikes.length).toBeLessThanOrEqual(2);
  });

  it('adds twelve new cues', () => {
    expect(newCues).toEqual([
      'swoosh',
      'swish',
      'swipe',
      'whoosh',
      'pop',
      'plop',
      'flip',
      'thud',
      'shimmer',
      'zip',
      'pageTurn',
      'stretch',
    ]);
  });

  it.each(newCues)('%s is short, rate-limited and small', (name) => {
    const cue = soft.cues[name];
    expect(render(name).length / sampleRate).toBeLessThan(0.45);
    expect(cue.cooldownMs).toBeGreaterThanOrEqual(20);
    expect(cue.strikes.length).toBeGreaterThan(0);
    expect(cue.strikes.length).toBeLessThanOrEqual(5);
  });

  it.each(sweepCues)('%s is made of sweeps that stay in band', (name) => {
    for (const event of soft.cues[name].strikes) {
      expect(isSweep(event)).toBe(true);
      if (!isSweep(event)) continue;
      for (const hz of [event.fromHz, event.toHz]) {
        expect(hz).toBeGreaterThanOrEqual(250);
        expect(hz).toBeLessThanOrEqual(2400);
      }
    }
    const samples = render(name);
    const middle = samples.slice(Math.floor(samples.length * 0.25));
    const ratio =
      bandEnergy(middle, sampleRate, 4000, 12000) / bandEnergy(middle, sampleRate, 250, 2400);
    expect(10 * Math.log10(ratio)).toBeLessThan(-30);
  });

  it('makes whoosh the quietest sweep', () => {
    const whoosh = rms(render('whoosh'));
    for (const name of ['swoosh', 'swish', 'swipe'] as const) {
      expect(whoosh).toBeLessThan(rms(render(name)));
    }
  });

  it('files the new cues by category', () => {
    expect(soft.cues.shimmer.category).toBe('notification');
    for (const name of ['pop', 'plop'] as const) expect(soft.cues[name].category).toBe('feedback');
    for (const name of [...sweepCues, 'flip', 'thud', 'zip', 'pageTurn', 'stretch'] as const) {
      expect(soft.cues[name].category).toBe('motion');
    }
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

  it('rings complete as a rising two-strike notification', () => {
    const pitches = soft.cues.complete.strikes.map((strike) =>
      isSweep(strike) ? 0 : (strike.pitch ?? 1),
    );
    expect(soft.cues.complete.category).toBe('notification');
    expect(pitches).toHaveLength(2);
    expect(pitches[1]).toBeGreaterThan(pitches[0] ?? Number.POSITIVE_INFINITY);
  });

  it('keeps count a rate-limited feedback tick', () => {
    expect(soft.cues.count.category).toBe('feedback');
    expect(soft.cues.count.strikes).toHaveLength(1);
    expect(soft.cues.count.cooldownMs).toBeGreaterThanOrEqual(40);
  });

  it.each(['complete', 'count'] as const)('%s keeps almost no energy above 2.7 kHz', (name) => {
    const samples = render(name);
    const total = bandEnergy(samples, sampleRate, 0, sampleRate / 2);
    expect(bandEnergy(samples, sampleRate, 2700, sampleRate / 2) / total).toBeLessThan(0.05);
  });

  it('keeps hover a quiet feedback cue', () => {
    const peak = (samples: Float32Array) =>
      samples.reduce((top, x) => Math.max(top, Math.abs(x)), 0);
    expect(soft.cues.hover.category).toBe('feedback');
    expect(peak(render('hover'))).toBeLessThan(peak(render('tap')));
  });
});
