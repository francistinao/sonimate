import type { Transition } from '@sonimate/core';

export interface IntentOptions {
  motion?: boolean;
  sound?: boolean;
  transition?: Transition;
}

export interface IntentControls {
  dispose(): void;
}
