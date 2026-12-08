const nearScale = 1;
const farScale = 0.25;
const farGain = 0.6;
const openCutoffHz = 20000;
const farCutoffRatio = 0.2;

export function depthFromScale(scale: number): { gain: number; cutoffHz: number } {
  const distance = Math.min(1, Math.max(0, (nearScale - scale) / (nearScale - farScale)));
  return {
    gain: 1 - (1 - farGain) * distance,
    cutoffHz: openCutoffHz * farCutoffRatio ** distance,
  };
}
