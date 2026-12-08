import type { SoundEvent } from 'sonimate';

export interface TracedCue {
  cue: string;
  startTime: number;
  duration: number;
  peaks: number[];
  secondary: boolean;
}

const interactionWindowMs = 300;
const burstGapMs = 1500;
const burstLimit = 6;

export function envelope(samples: Float32Array, bins: number): number[] {
  const size = Math.max(1, Math.ceil(samples.length / bins));
  return Array.from({ length: bins }, (_, bin) => {
    let peak = 0;
    for (let index = bin * size; index < Math.min(samples.length, (bin + 1) * size); index++) {
      peak = Math.max(peak, Math.abs(samples[index] ?? 0));
    }
    return Math.min(1, peak);
  });
}

export function belongsToStage(
  event: SoundEvent,
  stage: Pick<Element, 'contains'>,
  lastInteractionMs: number | null,
  nowMs: number,
): boolean {
  const element = event.kind === 'follow' ? undefined : event.element;
  if (element) return stage.contains(element);
  return lastInteractionMs !== null && nowMs - lastInteractionMs <= interactionWindowMs;
}

export function burstOf(burst: readonly TracedCue[], incoming: TracedCue): TracedCue[] {
  const first = burst[0];
  if (!first || incoming.startTime - first.startTime > burstGapMs) {
    return [{ ...incoming, secondary: false }];
  }
  return [...burst, incoming]
    .slice(-burstLimit)
    .map((entry, index) => ({ ...entry, secondary: index > 0 }));
}

export function traceLabel(burst: readonly TracedCue[], muted: boolean): string {
  if (muted) return 'Sound off';
  const first = burst[0];
  if (!first) return '';
  return burst
    .map((entry) => `${entry.cue} ${((entry.startTime - first.startTime) / 1000).toFixed(2)} s`)
    .join(' · ');
}

export function sweep(elapsedMs: number, durationMs: number, reduced: boolean): number {
  if (reduced || durationMs <= 0) return 1;
  return Math.min(1, Math.max(0, elapsedMs / durationMs));
}
