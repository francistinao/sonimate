const elasticity = 0.55;

export function rubberBand(overshoot: number, dimension: number): number {
  const distance = Math.abs(overshoot);
  return Math.sign(overshoot) * (1 - 1 / ((distance * elasticity) / dimension + 1)) * dimension;
}
