import { describe, expect, it } from 'vitest';
import { bandEnergy } from '../../test/spectrum.ts';
import { paletteMaterials } from '../engine/palette-materials.ts';
import { isSweep, renderCue } from '../sources/cue.ts';
import { crisp } from './crisp.ts';
import { cueNames } from './cue-names.ts';
import { soft } from './soft.ts';
import type { CueName, Palette } from './types.ts';

const sampleRate = 48000;
const ceiling = 0.5;

const render = (palette: Palette, name: CueName) =>
  renderCue(palette.cues[name].strikes, {
    id: name,
    variant: 0,
    sampleRate,
    materials: paletteMaterials(palette),
  });

const peak = (samples: Float32Array) => samples.reduce((top, x) => Math.max(top, Math.abs(x)), 0);
const capSeconds = (palette: Palette, name: CueName) =>
  palette.cues[name].category === 'notification' ? 0.6 : 0.45;

describe.each([soft, crisp])('$name palette rules', (palette) => {
  it('has every cue with the same category as soft', () => {
    for (const name of cueNames) {
      expect(palette.cues[name].category).toBe(soft.cues[name].category);
    }
  });

  it.each(cueNames)('%s stays short, under the ceiling and in band', (name) => {
    const samples = render(palette, name);
    expect(samples.length / sampleRate).toBeLessThan(capSeconds(palette, name));
    expect(peak(samples)).toBeLessThanOrEqual(ceiling + 1e-6);
    if (palette.cues[name].strikes.some(isSweep)) return;
    const total = bandEnergy(samples, sampleRate, 0, sampleRate / 2);
    expect(bandEnergy(samples, sampleRate, 2700, sampleRate / 2) / total).toBeLessThan(0.05);
  });
});

describe('crisp', () => {
  it('keeps soft cooldowns, voice limits and follow sounds', () => {
    for (const name of cueNames) {
      expect(crisp.cues[name].cooldownMs).toBe(soft.cues[name].cooldownMs);
      expect(crisp.cues[name].maxVoices).toBe(soft.cues[name].maxVoices);
    }
    expect(crisp.follow).toEqual(soft.follow);
  });

  it('is shorter than soft on average', () => {
    const average = (palette: Palette) =>
      cueNames.reduce((sum, name) => sum + render(palette, name).length, 0) / cueNames.length;
    expect(average(crisp)).toBeLessThan(average(soft));
  });
});
