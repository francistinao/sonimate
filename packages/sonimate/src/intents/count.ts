import { play } from '@sonimate/audio';
import { type AnimationControls, animate, easings } from '@sonimate/core';
import { prepareAudio } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

export interface CountOptions extends IntentOptions {
  format?: Intl.NumberFormatOptions;
  duration?: number;
}

export interface CountControls extends IntentControls {
  set(value: number): Promise<void>;
}

const tickGapMs = 60;

const numberOf = (value: string | null | undefined) => {
  const parsed = value?.trim() ? Number(value) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : null;
};

export function count(element: HTMLElement, options: CountOptions = {}): CountControls {
  prepareAudio(options);
  const formatter = new Intl.NumberFormat(undefined, options.format);
  const initial = numberOf(element.dataset.value);
  const showing = initial !== null && element.textContent === formatter.format(initial);
  const state = { value: showing ? initial : (numberOf(element.textContent) ?? 0) };
  let lastTick = Number.NEGATIVE_INFINITY;
  let running: AnimationControls | null = null;

  const set = async (target: number) => {
    if (!Number.isFinite(target)) return;
    const from = state.value;
    let shown = element.textContent;
    running?.stop();
    running = animate(
      state,
      { value: target },
      {
        transition: { type: 'tween', duration: options.duration ?? 0.8, ease: easings.easeOut },
        onUpdate: () => {
          const text = formatter.format(state.value);
          if (text === shown) return;
          shown = text;
          element.textContent = text;
          const now = performance.now();
          if (options.sound === false || now - lastTick < tickGapMs) return;
          lastTick = now;
          const progress = target === from ? 1 : (state.value - from) / (target - from);
          void play('count', { element, pitch: 1 + 0.25 * progress });
        },
      },
    );
    await running.finished;
  };

  const observer = new MutationObserver(() => {
    const target = numberOf(element.dataset.value);
    if (target !== null) void set(target);
  });
  observer.observe(element, { attributes: true, attributeFilter: ['data-value'] });
  if (initial !== null && !showing) void set(initial);
  return {
    set,
    dispose() {
      observer.disconnect();
      running?.stop();
    },
  };
}
