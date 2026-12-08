import { type AnimationControls, animate } from '@sonimate/core';
import { rubberBand } from '@sonimate/core/gesture';
import { playCue, prepareAudio } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

export interface PullOptions extends Omit<IntentOptions, 'transition'> {
  threshold?: number;
  onRefresh?(): Promise<void>;
}

export interface RefreshDetail {
  waitUntil(promise: Promise<void>): void;
}

export function pull(container: HTMLElement, options: PullOptions = {}): IntentControls {
  prepareAudio(options);
  const threshold = options.threshold ?? 64;
  const overscroll = container.style.overscrollBehaviorY;
  container.style.overscrollBehaviorY = 'contain';
  const listening = new AbortController();
  let content: HTMLElement | null = null;
  let startY: number | null = null;
  let offset = 0;
  let armed = false;
  let refreshing = false;
  let settling: AnimationControls | null = null;

  const moveTo = (target: HTMLElement, y: number) => {
    const controls = animate(target, { translate: `0px ${y}px` }, { transition: 'snappy' });
    settling = controls;
    return controls;
  };

  const springBack = (target: HTMLElement) => {
    const controls = moveTo(target, 0);
    void controls.finished.then(() => {
      if (settling === controls) target.style.removeProperty('translate');
    });
  };

  const begin = (y: number) => {
    const first = container.firstElementChild;
    if (refreshing || container.scrollTop > 0 || !(first instanceof HTMLElement)) return false;
    settling?.stop();
    settling = null;
    content = first;
    startY = y;
    offset = 0;
    armed = false;
    return true;
  };

  const follow = (y: number): boolean => {
    if (startY === null || !content) return false;
    const distance = y - startY;
    const pulling = distance > 0 && container.scrollTop <= 0;
    if (!pulling && offset === 0) return false;
    offset = pulling ? rubberBand(distance, Math.max(1, container.clientHeight)) : 0;
    content.style.translate = `0px ${offset}px`;
    if (!armed && offset >= threshold) playCue(container, 'detent', options);
    armed = offset >= threshold;
    return pulling;
  };

  const refresh = async (target: HTMLElement) => {
    refreshing = true;
    moveTo(target, threshold);
    const waits: Promise<void>[] = [];
    if (options.onRefresh) waits.push(options.onRefresh());
    const detail: RefreshDetail = { waitUntil: (promise) => waits.push(promise) };
    container.dispatchEvent(new CustomEvent('sonimate:refresh', { bubbles: true, detail }));
    const results = await Promise.allSettled(waits);
    for (const result of results) if (result.status === 'rejected') reportError(result.reason);
    if (listening.signal.aborted) return;
    refreshing = false;
    playCue(container, 'drop', options);
    springBack(target);
  };

  const finish = () => {
    const target = content;
    if (startY === null || !target) return;
    startY = null;
    if (armed) void refresh(target);
    else if (offset !== 0) springBack(target);
    armed = false;
    offset = 0;
  };

  const signal = listening.signal;

  container.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType === 'touch' || !event.isPrimary || event.button > 0) return;
      if (!begin(event.clientY)) return;
      event.preventDefault();
      const gesture = new AbortController();
      const on = { signal: AbortSignal.any([gesture.signal, signal]) };
      window.addEventListener('selectstart', (select) => select.preventDefault(), on);
      const end = (up: PointerEvent) => {
        if (up.pointerId !== event.pointerId) return;
        gesture.abort();
        finish();
      };
      window.addEventListener(
        'pointermove',
        (move) => {
          if (move.pointerId === event.pointerId) follow(move.clientY);
        },
        on,
      );
      window.addEventListener('pointerup', end, on);
      window.addEventListener('pointercancel', end, on);
    },
    { signal },
  );

  container.addEventListener(
    'touchstart',
    (event) => {
      const [touch] = event.touches;
      if (event.touches.length === 1 && touch) begin(touch.clientY);
    },
    { signal, passive: true },
  );
  container.addEventListener(
    'touchmove',
    (event) => {
      const [touch] = event.touches;
      if (touch && follow(touch.clientY) && event.cancelable) event.preventDefault();
    },
    { signal, passive: false },
  );
  container.addEventListener('touchend', finish, { signal });
  container.addEventListener('touchcancel', finish, { signal });

  return {
    dispose() {
      listening.abort();
      settling?.stop();
      content?.style.removeProperty('translate');
      container.style.overscrollBehaviorY = overscroll;
    },
  };
}
