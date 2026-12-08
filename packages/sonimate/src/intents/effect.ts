import { toCssName, writeStyle } from '@sonimate/core';
import { inView } from '@sonimate/core/in-view';
import { type EffectRun, runEffect } from '../effects/run-effect.ts';
import type { Effect } from '../effects/types.ts';
import { prepareAudio } from './run-motion.ts';
import type { IntentControls, IntentOptions, PlayableControls } from './types.ts';

export type EffectTrigger = 'click' | 'hover' | 'in-view' | 'mount' | 'manual';

export interface EffectIntentOptions extends IntentOptions {
  effect?: Effect;
  trigger?: EffectTrigger;
  delay?: number;
}

const defaultTrigger = { enter: 'mount', exit: 'manual', attention: 'click' } as const;
const triggerEvents = { click: 'click', hover: 'pointerenter' } as const;
const inert: PlayableControls = { play: () => Promise.resolve(), dispose() {} };

export function effectIntent(
  element: HTMLElement,
  options: EffectIntentOptions = {},
): IntentControls & PlayableControls {
  const { effect } = options;
  if (!effect) return inert;
  prepareAudio(options);
  let current: EffectRun | null = null;
  const play = () => {
    current = runEffect(element, effect, options);
    return current.finished;
  };
  const listening = new AbortController();
  let stopWatching = () => {};
  const trigger = options.trigger ?? defaultTrigger[effect.kind];
  if (trigger === 'click' || trigger === 'hover') {
    element.addEventListener(triggerEvents[trigger], () => void play(), {
      signal: listening.signal,
    });
  } else if (trigger === 'in-view') {
    const hidden = effect.kind === 'enter' && options.motion !== false ? effect.values : {};
    for (const [key, value] of Object.entries(hidden)) writeStyle(element, key, value);
    const reveal = () => {
      for (const key of Object.keys(hidden)) element.style.removeProperty(toCssName(key));
    };
    const stopInView = inView(element, () => void play());
    stopWatching = () => {
      stopInView();
      if (!current) reveal();
    };
  } else if (trigger === 'mount') {
    void play();
  }
  return {
    play,
    dispose() {
      listening.abort();
      stopWatching();
      current?.stop();
    },
  };
}
