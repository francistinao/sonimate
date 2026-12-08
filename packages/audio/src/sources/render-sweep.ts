import type { Sweep } from './cue.ts';
import { seededRandom } from './random.ts';

export interface SweepRenderOptions {
  pitch: number;
  gain: number;
  seed: number;
  sampleRate: number;
}

const stages = 2;
const ceilingHz = 2800;
const ceilingDamping = Math.SQRT2;

function envelopeAt(progress: number, peakAt: number): number {
  if (progress <= peakAt) return Math.sin((Math.PI / 2) * (progress / peakAt)) ** 2;
  return Math.cos((Math.PI / 2) * ((progress - peakAt) / (1 - peakAt))) ** 2;
}

export function renderSweep(sweep: Sweep, options: SweepRenderOptions): Float32Array<ArrayBuffer> {
  const { pitch, gain, seed, sampleRate } = options;
  const length = Math.round(sweep.durationSeconds * sampleRate);
  const output = new Float32Array(length);
  const random = seededRandom(seed);
  const damping = 1 / sweep.q;
  const peakAt = Math.min(0.95, Math.max(0.05, sweep.peakAt));
  const ratio = sweep.toHz / sweep.fromHz;
  const low = new Float64Array(stages);
  const band = new Float64Array(stages);
  const level = (sweep.gain ?? 1) * gain;
  const ceiling = 2 * Math.sin((Math.PI * Math.min(ceilingHz, sampleRate / 6)) / sampleRate);
  let ceilingLow = 0;
  let ceilingBand = 0;
  for (let index = 0; index < length; index++) {
    const progress = index / length;
    const centreHz = sweep.fromHz * pitch * ratio ** progress;
    const coefficient = 2 * Math.sin((Math.PI * Math.min(centreHz, sampleRate / 6)) / sampleRate);
    let signal = random();
    for (let stage = 0; stage < stages; stage++) {
      const high = signal - (low[stage] ?? 0) - damping * (band[stage] ?? 0);
      band[stage] = (band[stage] ?? 0) + coefficient * high;
      low[stage] = (low[stage] ?? 0) + coefficient * (band[stage] ?? 0);
      signal = (band[stage] ?? 0) * damping;
    }
    const ceilingHigh = signal - ceilingLow - ceilingDamping * ceilingBand;
    ceilingBand += ceiling * ceilingHigh;
    ceilingLow += ceiling * ceilingBand;
    signal = ceilingLow;
    const bandwidth = Math.sqrt(sweep.fromHz / centreHz);
    output[index] = signal * bandwidth * envelopeAt(progress, peakAt) * level;
  }
  return output;
}
