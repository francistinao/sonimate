import { followLive, type LiveFollow } from '@sonimate/audio';
import { type MotionValue, prefersReducedMotion } from '@sonimate/core';
import {
  type DragBounds,
  type DragOptions,
  type DragState,
  drag as dragGesture,
} from '@sonimate/core/gesture';
import { playCue, prepareAudio } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

export interface DragIntentOptions
  extends Omit<IntentOptions, 'motion' | 'transition'>,
    DragOptions {}

const frictionFullSpeed = 2000;
const moveThreshold = 3;
const stillMs = 60;
const stretchAt = 24;

const overscrollOf = ({ x, y }: DragState, { left, right, top, bottom }: DragBounds = {}) =>
  Math.max(
    left === undefined ? 0 : left - x,
    right === undefined ? 0 : x - right,
    top === undefined ? 0 : top - y,
    bottom === undefined ? 0 : y - bottom,
    0,
  );

const crossings = (from: number, to: number, points: readonly number[] = []) =>
  points.filter((point) => (from < point && to >= point) || (from > point && to <= point)).length;

export function drag(element: HTMLElement, options: DragIntentOptions = {}): IntentControls {
  prepareAudio(options);
  const audible = options.sound !== false;
  let friction: LiveFollow | null = null;
  let travelled = 0;
  let start: DragState | null = null;
  let stillTimer = 0;
  let stretched = false;

  const stopFriction = () => {
    clearTimeout(stillTimer);
    friction?.stop();
    friction = null;
  };

  const controls = dragGesture(element, {
    ...options,
    onStart(state) {
      start = state;
      travelled = 0;
      stretched = false;
      if (audible && !prefersReducedMotion()) friction = followLive('friction', { element });
      options.onStart?.(state);
    },
    onMove(state) {
      if (start) travelled = Math.max(travelled, Math.hypot(state.x - start.x, state.y - start.y));
      if (
        !stretched &&
        options.elastic !== false &&
        overscrollOf(state, options.bounds) > stretchAt
      ) {
        stretched = true;
        playCue(element, 'stretch', options);
      }
      if (friction) {
        friction.set(Math.hypot(state.velocityX, state.velocityY) / frictionFullSpeed);
        clearTimeout(stillTimer);
        stillTimer = window.setTimeout(() => friction?.set(0), stillMs);
      }
      options.onMove?.(state);
    },
    onEnd(state) {
      stopFriction();
      options.onEnd?.(state);
    },
    onSettle(state) {
      if (travelled > moveThreshold) playCue(element, 'drop', options);
      options.onSettle?.(state);
    },
  });

  const watchSnaps = (value: MotionValue<number>, points: readonly number[] | undefined) => {
    let previous = value.get();
    return value.on('change', (next) => {
      const count = audible ? crossings(previous, next, points) : 0;
      for (let index = 0; index < count; index++) playCue(element, 'detent', options);
      previous = next;
    });
  };
  const offX = watchSnaps(controls.x, options.snap?.x);
  const offY = watchSnaps(controls.y, options.snap?.y);

  return {
    dispose() {
      stopFriction();
      offX();
      offY();
      controls.dispose();
    },
  };
}
