export interface Clock {
  now(): number;
  request(callback: (timeMs: number) => void): number;
  cancel(handle: number): void;
}

export function rafClock(): Clock {
  return {
    now: () => performance.now(),
    request: (callback) => requestAnimationFrame(callback),
    cancel: (handle) => cancelAnimationFrame(handle),
  };
}
