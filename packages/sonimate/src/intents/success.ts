import { finishedOf, prepareAudio, runMotion } from './run-motion.ts';
import type { IntentOptions, PlayableControls } from './types.ts';

export function success(element: HTMLElement, options: IntentOptions = {}): PlayableControls {
  prepareAudio(options);
  return {
    play: () => finishedOf(runMotion(element, { scale: [0.9, 1] }, 'success', options, 'bouncy')),
    dispose() {},
  };
}
