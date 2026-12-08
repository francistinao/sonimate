import { watchAttribute } from './attribute-changes.ts';
import { finishedOf, prepareAudio, runMotion } from './run-motion.ts';
import type { IntentOptions, PlayableControls } from './types.ts';

const shake = ['0px', '-6px', '6px', '-4px', '4px', '0px'];
const wobble = ['0deg', '-2deg', '2deg', '-1deg', '1deg', '0deg'];

const isInvalid = (element: HTMLElement) => element.getAttribute('aria-invalid') === 'true';

export function error(element: HTMLElement, options: IntentOptions = {}): PlayableControls {
  prepareAudio(options);
  const motion =
    getComputedStyle(element).translate === 'none' ? { translate: shake } : { rotate: wobble };
  const play = () =>
    finishedOf(runMotion(element, motion, 'error', options, { type: 'tween', duration: 0.36 }));
  let invalid = isInvalid(element);
  const observer = watchAttribute(element, 'aria-invalid', (value) => {
    const next = value === 'true';
    if (next && !invalid) void play();
    invalid = next;
  });
  return { play, dispose: () => observer.disconnect() };
}
