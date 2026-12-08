import { playCue, prepareAudio } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

const idleMs = 150;

function nearestChild(element: HTMLElement): Element | null {
  const frame = element.getBoundingClientRect();
  let nearest: Element | null = null;
  let best = Number.POSITIVE_INFINITY;
  for (const child of element.children) {
    const box = child.getBoundingClientRect();
    const distance = Math.abs(box.left - frame.left) + Math.abs(box.top - frame.top);
    if (distance < best) {
      best = distance;
      nearest = child;
    }
  }
  return nearest;
}

export function snap(element: HTMLElement, options: IntentOptions = {}): IntentControls {
  prepareAudio(options);
  let current = nearestChild(element);
  const settle = () => {
    const next = nearestChild(element);
    if (!next || next === current) return;
    current = next;
    playCue(element, 'detent', options);
  };
  const listening = new AbortController();
  const on = { signal: listening.signal };
  let timer: ReturnType<typeof setTimeout> | undefined;
  const settled =
    'onscrollsnapchange' in element
      ? 'scrollsnapchange'
      : 'onscrollend' in element
        ? 'scrollend'
        : null;
  const idle = () => {
    clearTimeout(timer);
    timer = setTimeout(settle, idleMs);
  };
  if (settled) element.addEventListener(settled, settle, on);
  else element.addEventListener('scroll', idle, on);
  return {
    dispose() {
      listening.abort();
      clearTimeout(timer);
    },
  };
}
