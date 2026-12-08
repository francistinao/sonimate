import { play, type Travel } from '@sonimate/audio';
import { type AnimationControls, animate, easeInCubic, type Transition } from '@sonimate/core';
import { type DragBounds, type DragState, drag } from '@sonimate/core/gesture';
import { playCue, prepareAudio } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

export interface SwipeOptions extends Omit<IntentOptions, 'transition'> {
  axis?: 'x' | 'y';
  directions?: readonly Travel[];
  threshold?: number;
  flickVelocity?: number;
  reveal?: number;
  onSwipe?(direction: Travel): void;
}

const sides = { x: ['left', 'right'], y: ['up', 'down'] } as const;
const flyOff: Transition = { type: 'tween', duration: 0.22, ease: easeInCubic };
const flyOffDistance = 1.2;
const moveThreshold = 3;

export function swipe(element: HTMLElement, options: SwipeOptions = {}): IntentControls {
  prepareAudio(options);
  const axis = options.axis ?? 'x';
  const [back, forward] = sides[axis];
  const directions: readonly Travel[] = options.directions ?? sides[axis];
  const threshold = options.threshold ?? 0.4;
  const flickVelocity = options.flickVelocity ?? 800;
  const initial = { translate: element.style.translate, opacity: element.style.opacity };
  const size = () => Math.max(1, axis === 'x' ? element.offsetWidth : element.offsetHeight);
  const signOf = (direction: Travel) => (direction === back ? -1 : 1);
  const lowClosed = !directions.includes(back);
  const highClosed = !directions.includes(forward);
  const bounds: DragBounds =
    axis === 'x'
      ? { ...(lowClosed ? { left: 0 } : {}), ...(highClosed ? { right: 0 } : {}) }
      : { ...(lowClosed ? { top: 0 } : {}), ...(highClosed ? { bottom: 0 } : {}) };
  const along = (state: DragState) =>
    axis === 'x'
      ? { position: state.x, velocity: state.velocityX }
      : { position: state.y, velocity: state.velocityY };

  let rest = 0;
  let flying = false;
  let running: AnimationControls[] = [];
  let decision: (() => void) | null = null;

  const stop = () => {
    for (const controls of running) controls.stop();
    running = [];
  };

  const moveTo = (target: number) => {
    running = [animate(position(), { value: target }, { transition: 'snappy' })];
  };

  const settleAt = (target: number, moved: boolean) => {
    if (moved) playCue(element, 'release', options);
    moveTo(target);
  };

  const open = (direction: Travel) => {
    playCue(element, 'detent', options);
    moveTo(signOf(direction) * (options.reveal ?? 0));
  };

  const dismiss = (direction: Travel) => {
    if (options.sound !== false) void play('swipe', { element, travel: direction });
    const current = [
      animate(
        position(),
        { value: signOf(direction) * size() * flyOffDistance },
        { transition: flyOff },
      ),
      animate(element, { opacity: 0 }, { transition: flyOff }),
    ];
    running = current;
    flying = true;
    void Promise.all(current.map((controls) => controls.finished)).then(() => {
      if (running !== current) return;
      flying = false;
      options.onSwipe?.(direction);
      element.dispatchEvent(
        new CustomEvent('sonimate:swipe', { bubbles: true, detail: { direction } }),
      );
    });
  };

  const controls = drag(element, {
    axis,
    bounds,
    momentum: false,
    onStart(state) {
      stop();
      decision = null;
      rest = flying ? 0 : along(state).position;
      if (flying) element.style.opacity = initial.opacity;
      flying = false;
    },
    onEnd(state) {
      const { position: at, velocity } = along(state);
      const delta = at - rest;
      const direction = delta < 0 ? back : forward;
      const flicked =
        Math.abs(velocity) >= flickVelocity && Math.sign(velocity) === Math.sign(delta);
      const far = Math.abs(delta) >= threshold * size() || flicked;
      const moved = Math.abs(delta) > moveThreshold;
      const closing = rest !== 0 && Math.sign(delta) !== Math.sign(rest);
      decision = () => {
        if (closing && (Math.abs(delta) >= Math.abs(rest) / 2 || flicked)) {
          return settleAt(0, moved);
        }
        const opening = options.reveal !== undefined && rest === 0;
        const opens = Math.abs(delta) >= (options.reveal ?? 0) / 2 || flicked;
        if (!directions.includes(direction) || !(opening ? opens : far)) {
          return settleAt(rest, moved);
        }
        if (opening) return open(direction);
        dismiss(direction);
      };
    },
    onSettle() {
      const next = decision;
      decision = null;
      next?.();
    },
  });

  const position = () => (axis === 'x' ? controls.x : controls.y);

  return {
    dispose() {
      stop();
      decision = null;
      controls.dispose();
      element.style.translate = initial.translate;
      element.style.opacity = initial.opacity;
    },
  };
}
