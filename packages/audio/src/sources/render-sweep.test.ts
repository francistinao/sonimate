import { describe, expect, it } from 'vitest';
import { bandEnergy } from '../../test/spectrum.ts';
import type { Sweep } from './cue.ts';
import { renderSweep } from './render-sweep.ts';

const sampleRate = 48000;
const sweep: Sweep = {
  kind: 'sweep',
  atSeconds: 0,
  durationSeconds: 0.3,
  fromHz: 400,
  toHz: 2000,
  q: 2,
  peakAt: 0.3,
};
const render = (overrides: Partial<Sweep> = {}, seed = 7) =>
  renderSweep({ ...sweep, ...overrides }, { pitch: 1, gain: 1, seed, sampleRate });

const quarter = (samples: Float32Array, index: number) => {
  const size = Math.floor(samples.length / 4);
  return samples.slice(index * size, (index + 1) * size);
};

const peakOf = (samples: Float32Array) => samples.reduce((max, s) => Math.max(max, Math.abs(s)), 0);

describe('renderSweep', () => {
  it('is deterministic for a seed', () => {
    expect(render({}, 7)).toEqual(render({}, 7));
    expect(render({}, 8)).not.toEqual(render({}, 7));
  });

  it('lasts its duration', () => {
    expect(render({ durationSeconds: 0.25 }).length).toBe(Math.round(0.25 * sampleRate));
  });

  it('moves its energy from fromHz toward toHz', () => {
    const samples = render({ peakAt: 0.5 });
    const first = quarter(samples, 0);
    const last = quarter(samples, 3);
    const low = (part: Float32Array) => bandEnergy(part, sampleRate, 300, 600);
    const high = (part: Float32Array) => bandEnergy(part, sampleRate, 1500, 2500);
    expect(low(first) / bandEnergy(first, sampleRate, 100, 4000)).toBeGreaterThan(
      low(last) / bandEnergy(last, sampleRate, 100, 4000),
    );
    expect(high(last) / bandEnergy(last, sampleRate, 100, 4000)).toBeGreaterThan(
      high(first) / bandEnergy(first, sampleRate, 100, 4000),
    );
  });

  it('keeps energy above 4 kHz at least 30 dB below the band', () => {
    const samples = render({ fromHz: 600, toHz: 1200, peakAt: 0.5 });
    const middle = samples.slice(Math.floor(samples.length * 0.35));
    const ratio =
      bandEnergy(middle, sampleRate, 4000, 12000) / bandEnergy(middle, sampleRate, 300, 2400);
    expect(10 * Math.log10(ratio)).toBeLessThan(-30);
  });

  it('peaks near peakAt', () => {
    const samples = render();
    const window = Math.round(0.03 * sampleRate);
    const hop = Math.round(0.005 * sampleRate);
    let best = 0;
    let bestEnergy = 0;
    for (let start = 0; start + window <= samples.length; start += hop) {
      let energy = 0;
      for (let index = start; index < start + window; index++) energy += (samples[index] ?? 0) ** 2;
      if (energy > bestEnergy) {
        bestEnergy = energy;
        best = (start + window / 2) / sampleRate;
      }
    }
    expect(Math.abs(best - 0.3 * 0.3)).toBeLessThanOrEqual(0.1 * 0.3);
  });

  it('starts and ends quietly', () => {
    const samples = render();
    const edge = Math.round(0.005 * sampleRate);
    const peak = peakOf(samples);
    expect(peakOf(samples.slice(0, edge))).toBeLessThan(0.05 * peak);
    expect(peakOf(samples.slice(-edge))).toBeLessThan(0.05 * peak);
  });
});
