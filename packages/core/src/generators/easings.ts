export type Easing = (progress: number) => number;

export function cubicBezier(x1: number, y1: number, x2: number, y2: number): Easing {
  const sample = (t: number, a: number, b: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  const slope = (t: number, a: number, b: number) =>
    3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  const solveX = (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const error = sample(t, x1, x2) - x;
      const d = slope(t, x1, x2);
      if (Math.abs(error) < 1e-7) return t;
      if (Math.abs(d) < 1e-6) break;
      t -= error / d;
    }
    let low = 0;
    let high = 1;
    t = x;
    for (let i = 0; i < 40; i++) {
      const value = sample(t, x1, x2);
      if (Math.abs(value - x) < 1e-7) return t;
      if (value < x) low = t;
      else high = t;
      t = (low + high) / 2;
    }
    return t;
  };
  return (progress) => {
    if (progress <= 0) return 0;
    if (progress >= 1) return 1;
    return sample(solveX(progress), y1, y2);
  };
}

export function steps(count: number, position: 'start' | 'end' = 'end'): Easing {
  return (progress) => {
    if (progress >= 1) return 1;
    if (progress <= 0) return 0;
    const step = position === 'start' ? Math.ceil(progress * count) : Math.floor(progress * count);
    return step / count;
  };
}

export const easings: {
  readonly linear: Easing;
  readonly easeIn: Easing;
  readonly easeOut: Easing;
  readonly easeInOut: Easing;
} = {
  linear: (progress) => progress,
  easeIn: cubicBezier(0.42, 0, 1, 1),
  easeOut: cubicBezier(0, 0, 0.58, 1),
  easeInOut: cubicBezier(0.42, 0, 0.58, 1),
};
