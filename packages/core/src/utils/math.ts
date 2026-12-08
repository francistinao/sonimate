export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function mix(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
}

export function progress(from: number, to: number, value: number): number {
  return from === to ? 0 : (value - from) / (to - from);
}
