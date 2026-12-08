import type { AudioEngine, PlayOptions, Voice } from '../engine/create-audio.ts';
import type { CueName } from '../palette/types.ts';

export interface ScheduledCue {
  cue: CueName;
  atMs: number;
  options?: PlayOptions;
}

const cancelFadeMs = 20;

export function scheduleCues(engine: AudioEngine, items: readonly ScheduledCue[]): () => void {
  let cancelled = false;
  const voices: Voice[] = [];
  for (const item of items) {
    void engine.play(item.cue, { ...item.options, atMs: item.atMs }).then((voice) => {
      if (!voice) return;
      if (cancelled) voice.release(cancelFadeMs);
      else voices.push(voice);
    });
  }
  return () => {
    cancelled = true;
    for (const voice of voices.splice(0)) voice.release(cancelFadeMs);
  };
}
