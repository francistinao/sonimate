import { play } from '@sonimate/audio';
import { inView } from '@sonimate/core/in-view';
import { prepareAudio, runMotion } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

export interface EnterOptions extends IntentOptions {
  selector?: string;
  stagger?: number;
}

const maxTicks = 4;
const tickGapSeconds = 0.06;

export function enter(container: HTMLElement, options: EnterOptions = {}): IntentControls {
  prepareAudio(options);
  const source = options.selector
    ? container.querySelectorAll(options.selector)
    : container.children;
  const items = [...source].filter((item): item is HTMLElement => item instanceof HTMLElement);
  const each = options.stagger ?? 0.04;
  const moves = options.motion !== false;
  if (moves) for (const item of items) item.style.opacity = '0';

  const stop = inView(container, () => {
    const startMs = performance.now();
    let lastTick = Number.NEGATIVE_INFINITY;
    let ticks = 0;
    items.forEach((item, index) => {
      const delay = index * each;
      runMotion(
        item,
        { opacity: [0, 1], translate: ['0px 8px', '0px 0px'] },
        null,
        options,
        'smooth',
        { delay },
      );
      if (ticks >= maxTicks || delay - lastTick < tickGapSeconds - 1e-9) return;
      ticks += 1;
      lastTick = delay;
      if (options.sound !== false)
        void play('tick', { element: item, atMs: startMs + delay * 1000 });
    });
  });

  return {
    dispose() {
      stop();
      if (moves) for (const item of items) item.style.removeProperty('opacity');
    },
  };
}
