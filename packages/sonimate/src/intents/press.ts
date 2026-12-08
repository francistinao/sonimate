import { prepareAudio, runMotion } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

const pressedScale = 0.97;
const activationKeys = new Set(['Enter', ' ']);

export function press(element: HTMLElement, options: IntentOptions = {}): IntentControls {
  prepareAudio(options);
  let pressed = false;
  const down = () => {
    if (pressed) return;
    pressed = true;
    runMotion(element, { scale: pressedScale }, 'press', options, 'snappy');
  };
  const lift = (cue: 'release' | null) => {
    if (!pressed) return;
    pressed = false;
    runMotion(element, { scale: 1 }, cue, options, 'snappy');
  };
  const pointerDown = (event: PointerEvent) => {
    if (event.button === 0) down();
  };
  const up = () => lift('release');
  const abandon = () => lift(null);
  const ownKey = (event: KeyboardEvent) =>
    event.target === element && activationKeys.has(event.key);
  const keyDown = (event: KeyboardEvent) => {
    if (!event.repeat && ownKey(event)) down();
  };
  const keyUp = (event: KeyboardEvent) => {
    if (ownKey(event)) up();
  };
  const listening = new AbortController();
  const on = { signal: listening.signal };
  element.addEventListener('pointerdown', pointerDown, on);
  element.addEventListener('pointerup', up, on);
  element.addEventListener('pointerleave', abandon, on);
  element.addEventListener('pointercancel', abandon, on);
  element.addEventListener('blur', abandon, on);
  element.addEventListener('keydown', keyDown, on);
  element.addEventListener('keyup', keyUp, on);
  return { dispose: () => listening.abort() };
}
