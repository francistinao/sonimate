import type { Generator } from '../generators/types.ts';

interface Stop {
  progress: number;
  at: number;
}

const tolerance = 1e-4;

const round = (value: number, places: number) => {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
};

export function toLinearEasing(
  generator: Generator,
  from: number,
  to: number,
  stepMs = 10,
): { easing: string; durationMs: number } {
  const durationMs = Math.round(generator.durationSeconds * 1000);
  if (from === to || durationMs === 0) return { easing: 'linear(0, 1)', durationMs };

  const samples: Stop[] = [];
  for (let ms = 0; ms < durationMs; ms += stepMs) {
    samples.push({
      progress: round((generator.next(ms / 1000).value - from) / (to - from), 4),
      at: ms / durationMs,
    });
  }
  samples.push({ progress: 1, at: 1 });

  const kept: Stop[] = [samples[0] ?? { progress: 0, at: 0 }];
  for (let i = 1; i < samples.length - 1; i++) {
    const previous = kept[kept.length - 1];
    const current = samples[i];
    const next = samples[i + 1];
    if (!previous || !current || !next) continue;
    const share = (current.at - previous.at) / (next.at - previous.at);
    const expected = previous.progress + (next.progress - previous.progress) * share;
    if (Math.abs(expected - current.progress) > tolerance) kept.push(current);
  }
  kept.push({ progress: 1, at: 1 });

  const stops = kept.map((stop, index) => {
    if (index === 0) return String(stop.progress);
    if (index === kept.length - 1) return '1';
    return `${stop.progress} ${round(stop.at * 100, 2)}%`;
  });
  return { easing: `linear(${stops.join(', ')})`, durationMs };
}
