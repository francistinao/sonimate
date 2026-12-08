import type { AnimationOptions } from '../animation/types.ts';
import type { Generator, Peak } from '../generators/types.ts';

export interface MotionStartEvent {
  id: number;
  element: Element | null;
  target: unknown;
  keys: readonly string[];
  startTimeMs: number;
  durationSeconds: number;
  peaks: readonly Peak[];
  generators: ReadonlyMap<string, readonly Generator[]>;
  options: AnimationOptions;
}

export interface MotionEndEvent {
  id: number;
  element: Element | null;
  atMs: number;
}

export interface MotionEvents {
  on(event: 'start', listener: (event: MotionStartEvent) => void): () => void;
  on(event: 'settle' | 'interrupt', listener: (event: MotionEndEvent) => void): () => void;
  emit(event: 'start', payload: MotionStartEvent): void;
  emit(event: 'settle' | 'interrupt', payload: MotionEndEvent): void;
}

const busKey = Symbol.for('sonimate.motion-events');

function createBus(): MotionEvents {
  const starts = new Set<(event: MotionStartEvent) => void>();
  const ends = new Map<'settle' | 'interrupt', Set<(event: MotionEndEvent) => void>>([
    ['settle', new Set()],
    ['interrupt', new Set()],
  ]);
  return {
    on(event: 'start' | 'settle' | 'interrupt', listener: (event: never) => void) {
      const set: Set<(event: never) => void> | undefined =
        event === 'start' ? starts : ends.get(event);
      set?.add(listener);
      return () => {
        set?.delete(listener);
      };
    },
    emit(event: 'start' | 'settle' | 'interrupt', payload: MotionStartEvent | MotionEndEvent) {
      if ('keys' in payload) {
        for (const listener of [...starts]) listener(payload);
        return;
      }
      if (event === 'start') return;
      for (const listener of [...(ends.get(event) ?? [])]) listener(payload);
    },
  };
}

const isBus = (value: unknown): value is MotionEvents =>
  typeof value === 'object' && value !== null && 'on' in value && 'emit' in value;

export function motionEvents(): MotionEvents {
  const existing: unknown = Reflect.get(globalThis, busKey);
  if (isBus(existing)) return existing;
  const bus = createBus();
  Reflect.set(globalThis, busKey, bus);
  return bus;
}
