const peakCeiling = 0.5;
const rmsCeiling = 0.25;
const rmsWindowSeconds = 0.025;

export function normalize(
  samples: Float32Array<ArrayBuffer>,
  sampleRate: number,
): Float32Array<ArrayBuffer> {
  const size = Math.max(1, Math.round(rmsWindowSeconds * sampleRate));
  let peak = 0;
  let sum = 0;
  let loudest = 0;
  for (let index = 0; index < samples.length; index++) {
    const sample = samples[index] ?? 0;
    peak = Math.max(peak, Math.abs(sample));
    sum += sample * sample;
    if (index >= size) sum -= (samples[index - size] ?? 0) ** 2;
    loudest = Math.max(loudest, sum);
  }
  if (peak === 0) return samples;
  const rms = Math.sqrt(loudest / size);
  const scale = Math.min(1, peakCeiling / peak, rmsCeiling / rms);
  if (scale === 1) return samples;
  for (let index = 0; index < samples.length; index++) {
    samples[index] = (samples[index] ?? 0) * scale;
  }
  return samples;
}
