import { type Cue, isSweep } from '../sources/cue.ts';
import { type MaterialName, materials } from '../sources/materials.ts';
import { cueNames } from './cue-names.ts';
import { soft } from './soft.ts';
import type { CueName, Palette, PaletteCue } from './types.ts';

const brighter: Partial<Record<MaterialName, MaterialName>> = {
  wood: 'glass',
  plastic: 'metal',
  paper: 'tick',
  cloth: 'tick',
  rubber: 'tick',
};
const pitchLift = 1.06;

const brighten = (strikes: Cue): Cue =>
  strikes.map((event) =>
    isSweep(event)
      ? event
      : {
          ...event,
          material: brighter[event.material] ?? event.material,
          pitch: (event.pitch ?? 1) * pitchLift,
        },
  );

const cues: Record<CueName, PaletteCue> = { ...soft.cues };
for (const name of cueNames)
  cues[name] = { ...soft.cues[name], strikes: brighten(soft.cues[name].strikes) };

export const crisp: Palette = {
  name: 'crisp',
  cues,
  follow: soft.follow,
  materials: {
    glass: { ...materials.glass, tailSeconds: 0.07 },
    metal: { ...materials.metal, tailSeconds: 0.06 },
    bell: { ...materials.bell, tailSeconds: 0.3 },
    tick: { ...materials.tick, tailSeconds: 0.025 },
  },
};
