import {
  type AnimationOptions,
  type Generator,
  type MotionStartEvent,
  motionEvents,
  prefersReducedMotion,
} from '@sonimate/core';
import type {} from '../augment.ts';
import type { AudioEngine } from '../engine/create-audio.ts';
import { atProgress, crossings } from '../scheduler/predict.ts';
import { type ScheduledCue, scheduleCues } from '../scheduler/schedule-cues.ts';
import type { CueRef, SoundOption } from './sound-option.ts';

const impactBaseDb = -6;
const impactSpreadDb = 6;
const followStepSeconds = 0.01;

function cueAt(ref: CueRef, atMs: number, extraDb = 0): ScheduledCue {
  if (typeof ref === 'string') {
    return { cue: ref, atMs, options: extraDb === 0 ? {} : { gainDb: extraDb } };
  }
  return {
    cue: ref.cue,
    atMs,
    options: {
      gainDb: (ref.gainDb ?? 0) + extraDb,
      ...(ref.pitch === undefined ? {} : { pitch: ref.pitch }),
    },
  };
}

function isReduced(options: AnimationOptions): boolean {
  const mode = options.reducedMotion ?? 'user';
  return mode === 'always' || (mode === 'user' && prefersReducedMotion());
}

function leadGenerator(event: MotionStartEvent): Generator | undefined {
  const [key] = event.keys;
  return key === undefined ? undefined : event.generators.get(key)?.[0];
}

function planCues(event: MotionStartEvent, sound: SoundOption): ScheduledCue[] {
  const startMs = event.startTimeMs;
  const items: ScheduledCue[] = [];
  if (sound.start) items.push(cueAt(sound.start, startMs));
  if (sound.settle) items.push(cueAt(sound.settle, startMs + event.durationSeconds * 1000));
  const lead = leadGenerator(event);
  if (lead) {
    const from = lead.next(0).value;
    const to = lead.next(lead.durationSeconds).value;
    for (const point of sound.at ?? []) {
      const seconds = atProgress(lead, from, to, point.progress);
      if (seconds !== null) items.push(cueAt(point.cue, startMs + seconds * 1000));
    }
    if (sound.cross) {
      for (const crossing of crossings(lead, sound.cross.values)) {
        items.push(cueAt(sound.cross.cue, startMs + crossing.atSeconds * 1000));
      }
    }
  }
  const firstSpeed = event.peaks[0]?.speed ?? 0;
  if (sound.impact && firstSpeed > 0) {
    for (const peak of event.peaks) {
      const gainDb = Math.min(0, impactBaseDb + impactSpreadDb * (peak.speed / firstSpeed - 1));
      items.push(cueAt(sound.impact, startMs + peak.atSeconds * 1000, gainDb));
    }
  }
  return items;
}

function speedLevels(generator: Generator): number[] {
  const steps = Math.max(1, Math.ceil(generator.durationSeconds / followStepSeconds));
  const speeds = Array.from({ length: steps + 1 }, (_, step) =>
    Math.abs(
      generator.next(Math.min(step * followStepSeconds, generator.durationSeconds)).velocity,
    ),
  );
  const fastest = Math.max(...speeds);
  return fastest > 0 ? speeds.map((speed) => speed / fastest) : speeds;
}

export function attachSound(engine: AudioEngine): () => void {
  const pending = new Map<number, () => void>();
  const events = motionEvents();

  const offStart = events.on('start', (event) => {
    const { sound } = event.options;
    if (!sound) return;
    const cancelCues = scheduleCues(engine, planCues(event, sound));
    const follow = new AbortController();
    const lead = leadGenerator(event);
    if (sound.follow && lead && !isReduced(event.options)) {
      void engine.follow(sound.follow.sound, {
        atMs: event.startTimeMs,
        durationSeconds: event.durationSeconds,
        levels: speedLevels(lead),
        signal: follow.signal,
      });
    }
    pending.set(event.id, () => {
      cancelCues();
      follow.abort();
    });
  });
  const offInterrupt = events.on('interrupt', (event) => {
    pending.get(event.id)?.();
    pending.delete(event.id);
  });
  const offSettle = events.on('settle', (event) => {
    pending.delete(event.id);
  });

  return () => {
    offStart();
    offInterrupt();
    offSettle();
    for (const cancel of pending.values()) cancel();
    pending.clear();
  };
}
