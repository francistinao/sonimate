const windowMs = 100;

interface Sample {
  x: number;
  y: number;
  timeMs: number;
}

export interface VelocityTracker {
  add(x: number, y: number, timeMs: number): void;
  velocity(): { x: number; y: number };
}

export function createVelocityTracker(): VelocityTracker {
  let samples: Sample[] = [];
  return {
    add(x, y, timeMs) {
      samples.push({ x, y, timeMs });
      samples = samples.filter((sample) => sample.timeMs >= timeMs - windowMs);
    },
    velocity() {
      const first = samples[0];
      const last = samples.at(-1);
      if (!first || !last || last.timeMs === first.timeMs) return { x: 0, y: 0 };
      const seconds = (last.timeMs - first.timeMs) / 1000;
      return { x: (last.x - first.x) / seconds, y: (last.y - first.y) / seconds };
    },
  };
}
