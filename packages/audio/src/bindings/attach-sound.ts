import {
  type AnimationOptions,
  type Generator,
  type MotionRetimeEvent,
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

function cueAt(ref: CueRef, atMs: number, element: Element | null, extraDb = 0): ScheduledCue {
  const cue = typeof ref === 'string' ? ref : ref.cue;
  const gainDb = (typeof ref === 'string' ? 0 : (ref.gainDb ?? 0)) + extraDb;
  const pitch = typeof ref === 'string' ? undefined : ref.pitch;
  return {
    cue,
    atMs,
    options: {
      ...(gainDb === 0 ? {} : { gainDb }),
      ...(pitch === undefined ? {} : { pitch }),
      ...(element ? { element } : {}),
    },
  };
}

function isReduced(options: AnimationOptions): boolean {
  const mode = options.reducedMotion ?? 'user';
  return mode === 'always' || (mode === 'user' && prefersReducedMotion());
}

function travelOf(generator: Generator): number {
  return Math.abs(generator.next(generator.durationSeconds).value - generator.next(0).value);
}

function leadGenerator(event: MotionStartEvent): Generator | undefined {
  const all = [...event.generators.values()].flat();
  return all.reduce<Generator | undefined>(
    (best, generator) => (!best || travelOf(generator) > travelOf(best) ? generator : best),
    undefined,
  );
}

function planCues(event: MotionStartEvent, sound: SoundOption): ScheduledCue[] {
  const startMs = event.startTimeMs;
  const { element } = event;
  const items: ScheduledCue[] = [];
  if (sound.start) items.push(cueAt(sound.start, startMs, element));
  if (sound.settle) {
    items.push(cueAt(sound.settle, startMs + event.durationSeconds * 1000, element));
  }
  const lead = leadGenerator(event);
  if (lead) {
    const from = lead.next(0).value;
    const to = lead.next(lead.durationSeconds).value;
    for (const point of sound.at ?? []) {
      const seconds = atProgress(lead, from, to, point.progress);
      if (seconds !== null) items.push(cueAt(point.cue, startMs + seconds * 1000, element));
    }
    if (sound.cross) {
      for (const crossing of crossings(lead, sound.cross.values)) {
        items.push(cueAt(sound.cross.cue, startMs + crossing.atSeconds * 1000, element));
      }
    }
  }
  const firstSpeed = event.peaks[0]?.speed ?? 0;
  if (sound.impact && firstSpeed > 0) {
    for (const peak of event.peaks) {
      const gainDb = Math.min(0, impactBaseDb + impactSpreadDb * (peak.speed / firstSpeed - 1));
      items.push(cueAt(sound.impact, startMs + peak.atSeconds * 1000, element, gainDb));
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

interface Pending {
  event: MotionStartEvent;
  sound: SoundOption;
  cancel: () => void;
}

function remaining(
  event: MotionStartEvent,
  sound: SoundOption,
  retimed: MotionRetimeEvent,
): ScheduledCue[] {
  return planCues(event, sound).flatMap((item) => {
    const offsetMs = item.atMs - event.startTimeMs;
    if (offsetMs <= retimed.timeMs) return [];
    return [{ ...item, atMs: retimed.atMs + (offsetMs - retimed.timeMs) / retimed.speed }];
  });
}

export function attachSound(engine: AudioEngine): () => void {
  const pending = new Map<number, Pending>();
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
    pending.set(event.id, {
      event,
      sound,
      cancel: () => {
        cancelCues();
        follow.abort();
      },
    });
  });
  const offRetime = events.on('retime', (retimed) => {
    const entry = pending.get(retimed.id);
    if (!entry) return;
    entry.cancel();
    entry.cancel = () => {};
    if (retimed.paused || retimed.speed <= 0) return;
    entry.cancel = scheduleCues(engine, remaining(entry.event, entry.sound, retimed));
  });
  const offInterrupt = events.on('interrupt', (event) => {
    pending.get(event.id)?.cancel();
    pending.delete(event.id);
  });
  const offSettle = events.on('settle', (event) => {
    pending.delete(event.id);
  });

  return () => {
    offStart();
    offRetime();
    offInterrupt();
    offSettle();
    for (const entry of pending.values()) entry.cancel();
    pending.clear();
  };
}
