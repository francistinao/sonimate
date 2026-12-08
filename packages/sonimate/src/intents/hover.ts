import { prefersReducedMotion } from '@sonimate/core';
import { setRest } from './rest.ts';
import { prepareAudio, runMotion } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

export interface HoverOptions extends IntentOptions {
  lift?: number;
  scale?: number;
  tilt?: number;
}

const settled = { scale: 1, translate: '0px 0px' };
const clamp = (value: number) => Math.min(1, Math.max(-1, value));
const round = (value: number) => Number(value.toFixed(3));

export function hover(element: HTMLElement, options: HoverOptions = {}): IntentControls {
  const motion = { ...options, sound: options.sound === true };
  const tilt = options.tilt ?? 0;
  prepareAudio(motion);
  let inside = false;
  let axis = '';

  const enter = (event: PointerEvent) => {
    if (inside || event.pointerType === 'touch' || prefersReducedMotion()) return;
    inside = true;
    const lifted = { scale: options.scale ?? 1.02, translate: `0px ${-(options.lift ?? 2)}px` };
    setRest(element, lifted);
    runMotion(element, lifted, 'hover', motion, 'snappy');
  };

  const lean = (event: PointerEvent) => {
    if (!inside || tilt === 0) return;
    const box = element.getBoundingClientRect();
    const x = clamp(((event.clientX - box.left) / box.width) * 2 - 1);
    const y = clamp(((event.clientY - box.top) / box.height) * 2 - 1);
    axis = `${round(-y)} ${round(x)} 0`;
    element.style.rotate = `${axis} ${round(tilt * Math.min(1, Math.hypot(x, y)))}deg`;
  };

  const leave = () => {
    if (!inside) return;
    inside = false;
    setRest(element, settled);
    runMotion(
      element,
      axis ? { ...settled, rotate: `${axis} 0deg` } : settled,
      null,
      motion,
      'snappy',
    );
    axis = '';
  };

  const listening = new AbortController();
  const on = { signal: listening.signal };
  element.addEventListener('pointerenter', enter, on);
  element.addEventListener('pointermove', lean, on);
  element.addEventListener('pointerleave', leave, on);
  element.addEventListener('pointercancel', leave, on);
  return { dispose: () => listening.abort() };
}
