import { viewTransition } from '../view-transition.ts';
import { prepareAudio } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

export interface TransitionControls extends IntentControls {
  play(update: () => void | Promise<void>): Promise<void>;
}

export function transition(element: HTMLElement, options: IntentOptions = {}): TransitionControls {
  prepareAudio(options);
  return {
    play: (update) =>
      viewTransition(update, {
        element,
        ...(options.sound === false ? { sound: false } : {}),
        ...(options.motion === false ? { motion: false } : {}),
      }),
    dispose() {},
  };
}
