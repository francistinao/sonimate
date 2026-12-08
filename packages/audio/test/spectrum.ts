const windowSize = 4096;

export function bandEnergy(
  samples: Float32Array,
  sampleRate: number,
  fromHz: number,
  toHz: number,
): number {
  const binHz = sampleRate / windowSize;
  const firstBin = Math.max(0, Math.ceil(fromHz / binHz));
  const lastBin = Math.min(windowSize / 2, Math.floor(toHz / binHz));
  const length = Math.min(windowSize, samples.length);
  let energy = 0;
  for (let bin = firstBin; bin <= lastBin; bin++) {
    let real = 0;
    let imaginary = 0;
    const step = (2 * Math.PI * bin) / windowSize;
    for (let index = 0; index < length; index++) {
      const sample = samples[index] ?? 0;
      real += sample * Math.cos(step * index);
      imaginary -= sample * Math.sin(step * index);
    }
    energy += real * real + imaginary * imaginary;
  }
  return energy;
}
