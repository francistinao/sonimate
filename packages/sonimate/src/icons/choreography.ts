import type { CueEvent } from '@sonimate/audio';
import type { Transition } from '@sonimate/core';
import type { Keyframes } from '../intents/types.ts';

export interface ChoreographyPart {
  keyframes: Keyframes;
  transition?: Transition;
  delay?: number;
  origin?: string;
}

export interface Choreography {
  name: string;
  duration: number;
  parts: Readonly<Record<string, ChoreographyPart>>;
  strikes: readonly CueEvent[];
}
