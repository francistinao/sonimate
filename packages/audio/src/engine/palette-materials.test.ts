import { describe, expect, it } from 'vitest';
import { soft } from '../palette/soft.ts';
import type { Palette } from '../palette/types.ts';
import { renderCue } from '../sources/cue.ts';
import { materials } from '../sources/materials.ts';
import { paletteMaterials } from './palette-materials.ts';

const sampleRate = 48000;
const lastSound = (samples: Float32Array) => {
  for (let index = samples.length - 1; index >= 0; index--) {
    if (Math.abs(samples[index] ?? 0) > 1e-4) return index;
  }
  return -1;
};

const short: Palette = {
  ...soft,
  name: 'short',
  materials: { tick: { ...materials.tick, tailSeconds: 0.02 } },
};

const render = (palette: Palette) =>
  renderCue(palette.cues.tick.strikes, {
    id: 'tick',
    variant: 0,
    sampleRate,
    materials: paletteMaterials(palette),
  });

describe('paletteMaterials', () => {
  it('lets a palette shorten a material', () => {
    expect(lastSound(render(short))).toBeLessThan(lastSound(render(soft)));
  });

  it('leaves soft renders unchanged', () => {
    expect(render(soft)).toEqual(
      renderCue(soft.cues.tick.strikes, { id: 'tick', variant: 0, sampleRate }),
    );
  });

  it('layers palette materials over engine materials', () => {
    const engine = { ...materials, wood: { ...materials.wood, tailSeconds: 0.05 } };
    const merged = paletteMaterials(short, engine);
    expect(merged.wood.tailSeconds).toBe(0.05);
    expect(merged.tick.tailSeconds).toBe(0.02);
  });
});
