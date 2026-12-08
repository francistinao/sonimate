import type { Clock } from './clock.ts';

export interface ManualClock extends Clock {
  advance(ms: number): void;
}

export function createManualClock(startMs = 0): ManualClock {
  let time = startMs;
  let nextHandle = 1;
  let pending = new Map<number, (timeMs: number) => void>();
  return {
    now: () => time,
    request(callback) {
      const handle = nextHandle++;
      pending.set(handle, callback);
      return handle;
    },
    cancel(handle) {
      pending.delete(handle);
    },
    advance(ms) {
      time += ms;
      const due = pending;
      pending = new Map();
      for (const callback of due.values()) callback(time);
    },
  };
}
