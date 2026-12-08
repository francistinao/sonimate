import { type Clock, rafClock } from './clock.ts';

export type Phase = 'read' | 'update' | 'render' | 'postRender';

export interface FrameInfo {
  timeMs: number;
  deltaMs: number;
}

export interface FrameLoop {
  schedule(phase: Phase, task: (frame: FrameInfo) => void, keepAlive?: boolean): () => void;
  now(): number;
  readonly timeMs: number;
  readonly idle: boolean;
}

type Task = (frame: FrameInfo) => void;

const phases: readonly Phase[] = ['read', 'update', 'render', 'postRender'];

export function createFrameLoop(clock: Clock = rafClock()): FrameLoop {
  const queues = new Map<Phase, Set<Task>>(phases.map((phase) => [phase, new Set()]));
  const persistent = new Map<Phase, Set<Task>>(phases.map((phase) => [phase, new Set()]));
  let handle: number | null = null;
  let lastTime = 0;

  const hasWork = () =>
    phases.some((phase) => (queues.get(phase)?.size ?? 0) + (persistent.get(phase)?.size ?? 0) > 0);

  let running = false;
  const runFrame = (timeMs: number) => {
    handle = null;
    running = true;
    const frame = { timeMs, deltaMs: timeMs - lastTime };
    lastTime = timeMs;
    const failures: unknown[] = [];
    const run = (task: Task) => {
      try {
        task(frame);
      } catch (error) {
        failures.push(error);
      }
    };
    for (const phase of phases) {
      const due = queues.get(phase) ?? new Set<Task>();
      queues.set(phase, new Set());
      for (const task of due) run(task);
      for (const task of [...(persistent.get(phase) ?? [])]) run(task);
    }
    running = false;
    if (hasWork()) handle = clock.request(runFrame);
    if (failures.length > 0) throw failures[0];
  };

  return {
    now: () => clock.now(),
    get timeMs() {
      return lastTime;
    },
    get idle() {
      return handle === null;
    },
    schedule(phase, task, keepAlive = false) {
      const target = keepAlive ? persistent.get(phase) : queues.get(phase);
      target?.add(task);
      if (handle === null && !running) {
        lastTime = clock.now();
        handle = clock.request(runFrame);
      }
      return () => {
        target?.delete(task);
        if (!hasWork() && handle !== null) {
          clock.cancel(handle);
          handle = null;
        }
      };
    },
  };
}

let shared: FrameLoop | undefined;

export function defaultFrameLoop(): FrameLoop {
  shared ??= createFrameLoop();
  return shared;
}
