import { materials as defaultMaterials, type Material, type MaterialName } from './materials.ts';
import { normalize } from './normalize.ts';
import { seededRandom } from './random.ts';
import { renderStrike } from './render-strike.ts';
import { seedOf } from './seed.ts';

export interface Strike {
  material: MaterialName;
  atSeconds: number;
  pitch?: number;
  gain?: number;
}

export type Cue = readonly Strike[];

export interface CueRenderOptions {
  id: string;
  variant: number;
  sampleRate: number;
  materials?: Readonly<Record<MaterialName, Material>>;
}

const detune = 0.03;
const levelSpreadDb = 1.5;
const mixHeadroom = 0.35;

export function compressPitch(pitch: number): number {
  return Math.min(1.26, Math.max(0.8, pitch ** 0.55));
}

export function renderCue(cue: Cue, options: CueRenderOptions): Float32Array<ArrayBuffer> {
  const { sampleRate } = options;
  const table = options.materials ?? defaultMaterials;
  const random = seededRandom(seedOf(`${options.id}#${options.variant}`));
  const rendered = cue.map((strike) => {
    const pitch = (strike.pitch ?? 1) * (1 + detune * random());
    const gain = mixHeadroom * (strike.gain ?? 1) * 10 ** ((levelSpreadDb * random()) / 20);
    const seed = Math.floor((random() + 1) * 2 ** 31);
    const offset = Math.round(strike.atSeconds * sampleRate);
    const samples = renderStrike(table[strike.material], { pitch, gain, seed, sampleRate });
    return { offset, samples };
  });
  const length = rendered.reduce(
    (max, { offset, samples }) => Math.max(max, offset + samples.length),
    0,
  );
  const output = new Float32Array(length);
  for (const { offset, samples } of rendered) {
    for (let index = 0; index < samples.length; index++) {
      output[offset + index] = (output[offset + index] ?? 0) + (samples[index] ?? 0);
    }
  }
  return normalize(output, sampleRate);
}
