import { playCue, prepareAudio, runMotion } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

const variable = '--sonimate-focus';

export function focus(element: HTMLElement, options: IntentOptions = {}): IntentControls {
  const motion = { ...options, sound: options.sound === true };
  prepareAudio(motion);
  let shown = false;
  const spring = (to: number) => {
    if (options.motion === false) {
      element.style.setProperty(variable, String(to));
      return;
    }
    const from = Number(element.style.getPropertyValue(variable) || 0);
    runMotion(element, { [variable]: [from, to] }, null, motion, 'bouncy');
  };
  const show = () => {
    if (!element.matches(':focus-visible')) return;
    shown = true;
    playCue(element, 'tick', motion);
    spring(1);
  };
  const hide = () => {
    if (!shown) return;
    shown = false;
    spring(0);
  };
  const listening = new AbortController();
  const on = { signal: listening.signal };
  element.addEventListener('focus', show, on);
  element.addEventListener('blur', hide, on);
  return { dispose: () => listening.abort() };
}
