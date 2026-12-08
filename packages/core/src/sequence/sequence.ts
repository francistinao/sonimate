import { animate } from '../animation/animate.ts';
import { predictDuration } from '../animation/transition.ts';
import type { AnimationControls, AnimationOptions } from '../animation/types.ts';
import { defaultFrameLoop, type FrameLoop } from '../frameloop/frame-loop.ts';
import type { Keyframe } from '../targets/types.ts';

export type SequencePosition = number | '<' | `+${number}` | `-${number}` | (string & {});

export type SequenceSegment =
  | string
  | readonly [
      target: unknown,
      keyframes: Readonly<Record<string, Keyframe | readonly Keyframe[]>>,
      options?: AnimationOptions & { at?: SequencePosition },
    ];

export interface SequenceControls {
  readonly starts: readonly number[];
  readonly finished: Promise<void>;
  stop(): void;
  cancel(): void;
}

interface Planned {
  start: number;
  run: () => AnimationControls;
  started: boolean;
  controls: AnimationControls | null;
}

function resolveStart(
  at: SequencePosition | undefined,
  cursor: number,
  previousStart: number,
  labels: ReadonlyMap<string, number>,
): number {
  if (at === undefined) return cursor;
  if (typeof at === 'number') return at;
  if (at === '<') return previousStart;
  if (/^[+-]\d/.test(at)) return cursor + Number(at);
  return labels.get(at) ?? cursor;
}

export function sequence(
  segments: readonly SequenceSegment[],
  options: { loop?: FrameLoop } = {},
): SequenceControls {
  const loop = options.loop ?? defaultFrameLoop();
  const labels = new Map<string, number>();
  const planned: Planned[] = [];
  let cursor = 0;
  let previousStart = 0;

  for (const segment of segments) {
    if (typeof segment === 'string') {
      labels.set(segment, cursor);
      continue;
    }
    const [target, keyframes, segmentOptions = {}] = segment;
    const { at, delay = 0, ...animation } = segmentOptions;
    const start = Math.max(0, resolveStart(at, cursor, previousStart, labels) + delay);
    const end = start + predictDuration(animation.transition ?? 'smooth');
    previousStart = start;
    cursor = Math.max(cursor, end);
    planned.push({
      start,
      started: false,
      controls: null,
      run: () => animate(target, keyframes, { ...animation, loop }),
    });
  }

  const startedAt = loop.now();
  let stopped = false;
  let resolveFinished: () => void = () => {};
  const finished = new Promise<void>((resolve) => {
    resolveFinished = resolve;
  });

  const settleWhenDone = () => {
    if (planned.some((item) => !item.started) && !stopped) return;
    const running = planned.flatMap((item) => (item.controls ? [item.controls.finished] : []));
    void Promise.all(running).then(() => resolveFinished());
  };

  const tick = () => {
    const elapsed = (loop.now() - startedAt) / 1000;
    for (const item of planned) {
      if (item.started || item.start > elapsed + 1e-9) continue;
      item.started = true;
      item.controls = item.run();
    }
    if (planned.every((item) => item.started)) {
      cancelTick();
      settleWhenDone();
    }
  };
  const cancelTick = loop.schedule('update', tick, true);
  tick();

  const halt = (how: 'stop' | 'cancel') => {
    stopped = true;
    cancelTick();
    for (const item of planned) item.controls?.[how]();
    settleWhenDone();
  };

  return {
    starts: planned.map((item) => item.start),
    finished,
    stop: () => halt('stop'),
    cancel: () => halt('cancel'),
  };
}
