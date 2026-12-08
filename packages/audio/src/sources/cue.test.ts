import { describe, expect, it } from 'vitest';
import { type Cue, compressPitch, renderCue } from './cue.ts';
import { materials } from './materials.ts';
import { normalize } from './normalize.ts';
import { seedOf } from './seed.ts';

const sampleRate = 48000;
const tap: Cue = [{ material: 'wood', atSeconds: 0 }];

const loudestRms = (samples: Float32Array, windowSeconds: number) => {
  const size = Math.round(windowSeconds * sampleRate);
  let sum = 0;
  let best = 0;
  for (let index = 0; index < samples.length; index++) {
    sum += (samples[index] ?? 0) ** 2;
    if (index >= size) sum -= (samples[index - size] ?? 0) ** 2;
    best = Math.max(best, sum);
  }
  return Math.sqrt(best / size);
};

const peak = (samples: Float32Array) => samples.reduce((max, x) => Math.max(max, Math.abs(x)), 0);

describe('cues', () => {
  it('seeds with FNV-1a', () => {
    expect(seedOf('tap')).toBe(2868333218);
  });

  it('renders four distinct variants that are each stable', () => {
    const variants = [0, 1, 2, 3].map((variant) =>
      renderCue(tap, { id: 'tap', variant, sampleRate }),
    );
    for (const [index, samples] of variants.entries()) {
      expect(renderCue(tap, { id: 'tap', variant: index, sampleRate })).toEqual(samples);
      for (const other of variants.slice(index + 1)) expect(other).not.toEqual(samples);
    }
  });

  it('places strikes at their time', () => {
    const late = renderCue([{ material: 'tick', atSeconds: 0.05 }], {
      id: 'late',
      variant: 0,
      sampleRate,
    });
    const before = late.subarray(0, Math.round(0.05 * sampleRate));
    expect(before.every((x) => Math.abs(x) < 1e-6)).toBe(true);
    expect(peak(late)).toBeGreaterThan(0.1);
  });

  it('normalises to the peak and loudness ceilings', () => {
    const chord: Cue = [
      { material: 'metal', atSeconds: 0 },
      { material: 'wood', atSeconds: 0.01, gain: 2 },
      { material: 'bell', atSeconds: 0.02, pitch: 1.2 },
    ];
    const samples = renderCue(chord, { id: 'chord', variant: 0, sampleRate });
    expect(peak(samples)).toBeLessThanOrEqual(0.5 + 1e-6);
    expect(loudestRms(samples, 0.025)).toBeLessThanOrEqual(0.25 + 1e-6);
    const quiet = normalize(new Float32Array([0, 0.01, -0.02, 0]), sampleRate);
    expect(peak(quiet)).toBeCloseTo(0.02);
  });

  it('compresses pitch into a narrow range', () => {
    expect(compressPitch(2)).toBe(1.26);
    expect(compressPitch(1)).toBe(1);
    expect(compressPitch(0.1)).toBe(0.8);
  });

  it('uses overridden materials', () => {
    const custom = {
      ...materials,
      wood: { ...materials.wood, modes: [{ hz: 300, gain: 1, decaySeconds: 0.02 }] },
    };
    expect(renderCue(tap, { id: 'tap', variant: 0, sampleRate, materials: custom })).not.toEqual(
      renderCue(tap, { id: 'tap', variant: 0, sampleRate }),
    );
  });

  it('keeps strike gain instead of normalising it away', () => {
    const full = renderCue([{ material: 'wood', atSeconds: 0 }], {
      id: 'g',
      variant: 0,
      sampleRate,
    });
    const half = renderCue([{ material: 'wood', atSeconds: 0, gain: 0.5 }], {
      id: 'g',
      variant: 0,
      sampleRate,
    });
    expect(peak(half) / peak(full)).toBeCloseTo(0.5, 2);
  });

  it('mixes a sweep and a strike', () => {
    const strike: Cue = [{ material: 'wood', atSeconds: 0 }];
    const mixed: Cue = [
      ...strike,
      {
        kind: 'sweep',
        atSeconds: 0.05,
        durationSeconds: 0.2,
        fromHz: 500,
        toHz: 1500,
        q: 1.5,
        peakAt: 0.4,
      },
    ];
    const options = { id: 'mix', variant: 0, sampleRate };
    const samples = renderCue(mixed, options);
    expect(samples.length).toBeGreaterThanOrEqual(Math.round(0.25 * sampleRate));
    expect(samples).not.toEqual(renderCue(strike, options));
  });
});
