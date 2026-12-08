import { prepareAudio } from '../intents/run-motion.ts';
import type { IntentOptions, PlayableControls } from '../intents/types.ts';
import type { Choreography } from './choreography.ts';
import { runChoreography } from './run-choreography.ts';

export interface IconOptions extends IntentOptions {
  choreography: Choreography;
  trigger?: 'click' | 'hover' | 'manual';
}

const triggerEvents = { click: 'click', hover: 'pointerenter' } as const;

export function icon(element: HTMLElement, options: IconOptions): PlayableControls {
  prepareAudio(options);
  let current: AbortController | null = null;
  const play = () => {
    current?.abort();
    const controller = new AbortController();
    current = controller;
    return runChoreography(element, options.choreography, {
      ...options,
      signal: controller.signal,
    });
  };
  const listening = new AbortController();
  const trigger = options.trigger ?? 'click';
  if (trigger !== 'manual') {
    element.addEventListener(triggerEvents[trigger], () => void play(), {
      signal: listening.signal,
    });
  }
  return {
    play,
    dispose() {
      listening.abort();
      current?.abort();
    },
  };
}
