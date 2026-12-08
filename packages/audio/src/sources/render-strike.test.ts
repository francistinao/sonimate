import { describe, expect, it } from 'vitest';
import { bandEnergy } from '../../test/spectrum.ts';
import { type MaterialName, materials } from './materials.ts';
import { renderStrike } from './render-strike.ts';

const sampleRate = 48000;
const strike = (name: MaterialName, seed = 1) =>
  renderStrike(materials[name], { pitch: 1, gain: 1, seed, sampleRate });

const onsetWindow = Math.round(0.005 * sampleRate);

const loudestWindowStart = (samples: Float32Array) => {
  let sum = 0;
  for (let index = 0; index < onsetWindow; index++) sum += (samples[index] ?? 0) ** 2;
  let best = 0;
  let bestSum = sum;
  for (let start = 1; start + onsetWindow <= samples.length; start++) {
    sum += (samples[start + onsetWindow - 1] ?? 0) ** 2 - (samples[start - 1] ?? 0) ** 2;
    if (sum > bestSum) {
      bestSum = sum;
      best = start;
    }
  }
  return best;
};

const names = Object.keys(materials).filter((name): name is MaterialName => name in materials);

describe.each(names)('%s strike', (name) => {
  const material = materials[name];
  const samples = strike(name);
  const total = bandEnergy(samples, sampleRate, 0, sampleRate / 2);

  it('is deterministic per seed', () => {
    expect(strike(name, 7)).toEqual(strike(name, 7));
    expect(strike(name, 7)).not.toEqual(strike(name, 8));
  });

  it('lasts its tail', () => {
    expect(samples.length).toBe(Math.round(material.tailSeconds * sampleRate));
  });

  it('reaches full loudness within 3 ms', () => {
    expect(material.attackSeconds).toBeLessThanOrEqual(0.003);
    expect(loudestWindowStart(samples)).toBeLessThanOrEqual(Math.round(0.003 * sampleRate) + 1);
  });

  it('keeps almost no energy above 2.7 kHz', () => {
    expect(bandEnergy(samples, sampleRate, 2700, sampleRate / 2) / total).toBeLessThan(0.05);
  });

  it('puts its body between 150 Hz and 1.6 kHz', () => {
    const share = bandEnergy(samples, sampleRate, 150, 1600) / total;
    expect(share).toBeGreaterThan(name === 'air' || name === 'paper' ? 0.4 : 0.6);
  });

  it('ends in silence without NaN', () => {
    expect(samples.at(-1)).toBe(0);
    expect(samples.some(Number.isNaN)).toBe(false);
  });
});
