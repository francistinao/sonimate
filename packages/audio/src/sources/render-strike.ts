import type { Material } from './materials.ts';
import { seededRandom } from './random.ts';

export interface StrikeOptions {
  pitch: number;
  gain: number;
  seed: number;
  sampleRate: number;
}

const fadeSeconds = 0.015;

function glidePhaseSeconds(material: Material, seconds: number): number {
  const { glide } = material;
  if (!glide || glide.timeSeconds <= 0) return seconds;
  const span = glide.timeSeconds;
  const bend = glide.toRatio - 1;
  if (seconds < span) return seconds + (bend * seconds * seconds) / (2 * span);
  return span + (bend * span) / 2 + glide.toRatio * (seconds - span);
}

export function renderStrike(
  material: Material,
  options: StrikeOptions,
): Float32Array<ArrayBuffer> {
  const { pitch, gain, seed, sampleRate } = options;
  const length = Math.round(material.tailSeconds * sampleRate);
  const fadeLength = Math.min(length, Math.round(fadeSeconds * sampleRate));
  const output = new Float32Array(length);
  const random = seededRandom(seed);
  const { noise } = material;
  let smoothed = 0;
  for (let index = 0; index < length; index++) {
    const seconds = index / sampleRate;
    const phaseSeconds = glidePhaseSeconds(material, seconds);
    let value = 0;
    for (const mode of material.modes) {
      const envelope = mode.gain * Math.exp(-seconds / mode.decaySeconds);
      value += envelope * Math.sin(2 * Math.PI * mode.hz * pitch * phaseSeconds);
    }
    smoothed = noise.texture * smoothed + (1 - noise.texture) * random();
    value += noise.gain * Math.exp(-seconds / noise.decaySeconds) * smoothed;
    const attack = 1 - Math.exp(-seconds / material.attackSeconds);
    const remaining = length - 1 - index;
    const fade = remaining < fadeLength ? remaining / fadeLength : 1;
    if (fade > 0) output[index] = value * attack * fade * material.level * gain;
  }
  return output;
}
