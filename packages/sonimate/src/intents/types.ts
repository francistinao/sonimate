import type { Keyframe, Transition } from '@sonimate/core';

export interface IntentOptions {
  motion?: boolean;
  sound?: boolean;
  transition?: Transition;
}

export interface IntentControls {
  dispose(): void;
}

export type Keyframes = Readonly<Record<string, Keyframe | readonly Keyframe[]>>;

export interface PlayableControls extends IntentControls {
  play(): Promise<void>;
}

export interface DisclosureControls extends IntentControls {
  show(): Promise<void>;
  hide(): Promise<void>;
}
