import { animate } from '../animation/animate.ts';
import type { AnimationControls } from '../animation/types.ts';
import { inertia } from '../generators/inertia.ts';
import { type MotionValue, motionValue } from '../value/motion-value.ts';
import { rubberBand } from './rubber-band.ts';
import { createVelocityTracker } from './velocity-tracker.ts';

export interface DragBounds {
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
}

export interface DragState {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
}

export interface DragOptions {
  axis?: 'x' | 'y';
  bounds?: DragBounds;
  elastic?: boolean;
  momentum?: boolean;
  snap?: { x?: readonly number[]; y?: readonly number[] };
  reducedMotion?: 'user' | 'always' | 'never';
  onStart?(state: DragState): void;
  onMove?(state: DragState): void;
  onEnd?(state: DragState): void;
  onSettle?(state: DragState): void;
}

export interface DragControls {
  readonly x: MotionValue<number>;
  readonly y: MotionValue<number>;
  dispose(): void;
}

function constrain(
  value: number,
  min: number | undefined,
  max: number | undefined,
  size: number,
  elastic: boolean,
): number {
  if (min !== undefined && value < min) return elastic ? min + rubberBand(value - min, size) : min;
  if (max !== undefined && value > max) return elastic ? max + rubberBand(value - max, size) : max;
  return value;
}

function inlineTranslate(element: HTMLElement): { x: number; y: number } {
  const [x = '', y = ''] = element.style.translate.split(/\s+/);
  const pixels = (part: string) => (part.endsWith('px') ? Number.parseFloat(part) : 0);
  return { x: pixels(x), y: pixels(y) };
}

const touchActions = { x: 'pan-y', y: 'pan-x', both: 'none' } as const;

function claimTouchAction(element: HTMLElement, axis: DragOptions['axis']): () => void {
  if (element.style.touchAction) return () => {};
  element.style.touchAction = touchActions[axis ?? 'both'];
  return () => element.style.removeProperty('touch-action');
}

function capture(element: HTMLElement, pointerId: number): void {
  try {
    element.setPointerCapture(pointerId);
  } catch (error) {
    if (!(error instanceof DOMException)) throw error;
  }
}

const blockSelection = (event: Event) => event.preventDefault();

export function drag(element: HTMLElement, options: DragOptions = {}): DragControls {
  const seed = inlineTranslate(element);
  const x = motionValue(seed.x);
  const y = motionValue(seed.y);
  const releaseTouchAction = claimTouchAction(element, options.axis);
  const elastic = options.elastic ?? true;
  const bounds = options.bounds ?? {};
  const moves = { x: options.axis !== 'y', y: options.axis !== 'x' };
  let tracker = createVelocityTracker();
  let pointerId: number | null = null;
  let origin = { x: 0, y: 0 };
  let settling: AnimationControls[] = [];
  let gesture: AbortController | null = null;

  const render = () => {
    element.style.translate = `${x.get()}px ${y.get()}px`;
  };
  const offX = x.on('change', render);
  const offY = y.on('change', render);
  const state = (): DragState => {
    const velocity = tracker.velocity();
    return {
      x: x.get(),
      y: y.get(),
      velocityX: moves.x ? velocity.x : 0,
      velocityY: moves.y ? velocity.y : 0,
    };
  };

  const move = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    tracker.add(event.clientX, event.clientY, event.timeStamp);
    if (moves.x) {
      x.set(
        constrain(
          event.clientX - origin.x,
          bounds.left,
          bounds.right,
          Math.max(1, element.offsetWidth),
          elastic,
        ),
      );
    }
    if (moves.y) {
      y.set(
        constrain(
          event.clientY - origin.y,
          bounds.top,
          bounds.bottom,
          Math.max(1, element.offsetHeight),
          elastic,
        ),
      );
    }
    options.onMove?.(state());
  };

  const settleAxis = (
    value: MotionValue<number>,
    velocity: number,
    min: number | undefined,
    max: number | undefined,
    snapTo: readonly number[] | undefined,
  ) => {
    const limits = {
      ...(min === undefined ? {} : { min }),
      ...(max === undefined ? {} : { max }),
      ...(snapTo === undefined ? {} : { snapTo }),
    };
    const release = options.momentum === false ? 0 : velocity;
    const path = inertia({ from: value.get(), velocity: release, ...limits });
    return animate(
      value,
      { value: path.next(path.durationSeconds).value },
      {
        transition: { type: 'inertia', velocity: release, ...limits },
        ...(options.reducedMotion ? { reducedMotion: options.reducedMotion } : {}),
      },
    );
  };

  const end = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    gesture?.abort();
    tracker.add(event.clientX, event.clientY, event.timeStamp);
    const released = state();
    options.onEnd?.(released);
    settling = [
      ...(moves.x
        ? [settleAxis(x, released.velocityX, bounds.left, bounds.right, options.snap?.x)]
        : []),
      ...(moves.y
        ? [settleAxis(y, released.velocityY, bounds.top, bounds.bottom, options.snap?.y)]
        : []),
    ];
    const current = settling;
    void Promise.all(current.map((controls) => controls.finished)).then(() => {
      if (settling === current && pointerId === null) options.onSettle?.(state());
    });
  };

  const start = (event: PointerEvent) => {
    if (pointerId !== null || !event.isPrimary || event.button > 0) return;
    for (const controls of settling) controls.stop();
    settling = [];
    pointerId = event.pointerId;
    capture(element, event.pointerId);
    origin = { x: event.clientX - x.get(), y: event.clientY - y.get() };
    tracker = createVelocityTracker();
    tracker.add(event.clientX, event.clientY, event.timeStamp);
    gesture = new AbortController();
    const on = { signal: gesture.signal };
    window.addEventListener('pointermove', move, on);
    window.addEventListener('pointerup', end, on);
    window.addEventListener('pointercancel', end, on);
    window.addEventListener('selectstart', blockSelection, on);
    options.onStart?.(state());
  };

  const listening = new AbortController();
  element.addEventListener('pointerdown', start, { signal: listening.signal });

  return {
    x,
    y,
    dispose() {
      listening.abort();
      gesture?.abort();
      const stopping = settling;
      settling = [];
      for (const controls of stopping) controls.stop();
      releaseTouchAction();
      offX();
      offY();
    },
  };
}
