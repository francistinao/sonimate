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

export interface MotionRetimeEvent {
  id: number;
  element: Element | null;
  atMs: number;
  timeMs: number;
  speed: number;
  paused: boolean;
}

export interface MotionEventMap {
  start: MotionStartEvent;
  settle: MotionEndEvent;
  interrupt: MotionEndEvent;
  retime: MotionRetimeEvent;
}

export interface MotionEvents {
  on<K extends keyof MotionEventMap>(
    event: K,
    listener: (event: MotionEventMap[K]) => void,
  ): () => void;
  emit<K extends keyof MotionEventMap>(event: K, payload: MotionEventMap[K]): void;
}

type Listeners = { [K in keyof MotionEventMap]: Set<(event: MotionEventMap[K]) => void> };

const busKey = Symbol.for('sonimate.motion-events');

function createBus(): MotionEvents {
  const listeners: Listeners = {
    start: new Set(),
    settle: new Set(),
    interrupt: new Set(),
    retime: new Set(),
  };
  return {
    on(event, listener) {
      listeners[event].add(listener);
      return () => {
        listeners[event].delete(listener);
      };
    },
    emit(event, payload) {
      for (const listener of [...listeners[event]]) listener(payload);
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
