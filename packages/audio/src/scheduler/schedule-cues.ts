import type { AudioEngine, PlayOptions } from '../engine/create-audio.ts';
import type { CueName } from '../palette/types.ts';

export interface ScheduledCue {
  cue: CueName;
  atMs: number;
  options?: PlayOptions;
}

export function scheduleCues(engine: AudioEngine, items: readonly ScheduledCue[]): () => void {
  const controller = new AbortController();
  for (const item of items) {
    void engine.play(item.cue, { ...item.options, atMs: item.atMs, signal: controller.signal });
  }
  return () => controller.abort();
}
