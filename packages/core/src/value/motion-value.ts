import { type Clock, rafClock } from '../frameloop/clock.ts';

export type MotionValueEvent = 'change' | 'start' | 'settle';

export interface MotionValue<T extends number | string> {
  get(): T;
  set(value: T): void;
  getVelocity(): number;
  on(event: MotionValueEvent, listener: (value: T) => void): () => void;
  emit(event: 'start' | 'settle'): void;
}

const stillAfterMs = 50;

export function motionValue(initial: number, options?: { clock?: Clock }): MotionValue<number>;
export function motionValue(initial: string, options?: { clock?: Clock }): MotionValue<string>;
export function motionValue(
  initial: number | string,
  options: { clock?: Clock } = {},
): MotionValue<number> | MotionValue<string> {
  const clock = options.clock ?? rafClock();
  return typeof initial === 'number'
    ? createMotionValue<number>(initial, clock)
    : createMotionValue<string>(initial, clock);
}

function createMotionValue<T extends number | string>(initial: T, clock: Clock): MotionValue<T> {
  const listeners = new Map<MotionValueEvent, Set<(value: T) => void>>();
  let current = initial;
  let lastSetMs = clock.now();
  let velocity = 0;

  const notify = (event: MotionValueEvent) => {
    for (const listener of [...(listeners.get(event) ?? [])]) listener(current);
  };

  return {
    get: () => current,
    set(value) {
      if (Object.is(value, current)) return;
      const now = clock.now();
      if (typeof value === 'number' && typeof current === 'number' && now > lastSetMs) {
        velocity = ((value - current) / (now - lastSetMs)) * 1000;
      }
      current = value;
      lastSetMs = now;
      notify('change');
    },
    getVelocity() {
      if (typeof current !== 'number') return 0;
      return clock.now() - lastSetMs > stillAfterMs ? 0 : velocity;
    },
    on(event, listener) {
      const set = listeners.get(event) ?? new Set();
      set.add(listener);
      listeners.set(event, set);
      return () => set.delete(listener);
    },
    emit(event) {
      notify(event);
    },
  };
}
