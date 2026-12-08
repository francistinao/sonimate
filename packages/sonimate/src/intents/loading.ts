import { animate, easings, prefersReducedMotion } from '@sonimate/core';
import { repeat, runMotion } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

const pulse = { type: 'tween', duration: 1.2, ease: easings.easeInOut } as const;
const settle = { type: 'tween', duration: 0.2 } as const;

export function loading(element: HTMLElement, options: IntentOptions = {}): IntentControls {
  let stop: (() => void) | null = null;
  const halt = () => {
    if (!stop) return;
    stop();
    stop = null;
    runMotion(element, { opacity: 1, '--sonimate-loading': 0 }, null, options, settle);
  };
  const update = () => {
    const busy = element.getAttribute('aria-busy') === 'true';
    if (!busy) return halt();
    if (stop || options.motion === false || prefersReducedMotion()) return;
    stop = repeat(() =>
      animate(
        element,
        { opacity: [1, 0.55, 1], '--sonimate-loading': [0, 1, 0] },
        { transition: pulse },
      ),
    );
  };
  update();
  const observer = new MutationObserver(update);
  observer.observe(element, { attributes: true, attributeFilter: ['aria-busy'] });
  return {
    dispose() {
      observer.disconnect();
      halt();
    },
  };
}
