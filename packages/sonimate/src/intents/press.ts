import { runMotion } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

const pressedScale = 0.97;
const activationKeys = new Set(['Enter', ' ']);

export function press(element: HTMLElement, options: IntentOptions = {}): IntentControls {
  let pressed = false;
  const down = () => {
    if (pressed) return;
    pressed = true;
    runMotion(element, { scale: pressedScale }, 'press', options, 'snappy');
  };
  const up = () => {
    if (!pressed) return;
    pressed = false;
    runMotion(element, { scale: 1 }, 'release', options, 'snappy');
  };
  const keyDown = (event: KeyboardEvent) => {
    if (!event.repeat && activationKeys.has(event.key)) down();
  };
  const keyUp = (event: KeyboardEvent) => {
    if (activationKeys.has(event.key)) up();
  };
  const listening = new AbortController();
  const on = { signal: listening.signal };
  element.addEventListener('pointerdown', down, on);
  element.addEventListener('pointerup', up, on);
  element.addEventListener('pointerleave', up, on);
  element.addEventListener('pointercancel', up, on);
  element.addEventListener('blur', up, on);
  element.addEventListener('keydown', keyDown, on);
  element.addEventListener('keyup', keyUp, on);
  return { dispose: () => listening.abort() };
}
