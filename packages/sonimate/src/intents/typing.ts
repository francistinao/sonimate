import { animate, easings, prefersReducedMotion } from '@sonimate/core';
import { repeat, runMotion } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

export interface TypingOptions extends IntentOptions {
  stagger?: number;
}

const bounce = { type: 'tween', duration: 0.9, ease: easings.easeInOut } as const;
const settle = { type: 'tween', duration: 0.2 } as const;

export function typing(element: HTMLElement, options: TypingOptions = {}): IntentControls {
  const stagger = options.stagger ?? 0.15;
  let stops: (() => void)[] = [];
  const halt = () => {
    if (stops.length === 0) return;
    for (const stop of stops) stop();
    stops = [];
    for (const dot of element.children) {
      if (dot instanceof HTMLElement || dot instanceof SVGElement) {
        runMotion(dot, { translate: '0px 0px' }, null, options, settle);
      }
    }
  };
  const update = () => {
    if (element.hidden) return halt();
    if (stops.length > 0 || options.motion === false || prefersReducedMotion()) return;
    stops = [...element.children].flatMap((dot, index) =>
      dot instanceof HTMLElement || dot instanceof SVGElement
        ? [
            repeat((first) =>
              animate(
                dot,
                { translate: ['0px 0px', '0px -4px', '0px 0px'] },
                { transition: bounce, delay: first ? index * stagger : 0 },
              ),
            ),
          ]
        : [],
    );
  };
  update();
  const observer = new MutationObserver(update);
  observer.observe(element, { attributes: true, attributeFilter: ['hidden'] });
  return {
    dispose() {
      observer.disconnect();
      halt();
    },
  };
}
