import type { Palette } from '../palette/types.ts';

type FollowName = keyof Palette['follow'];

export type SoundEvent =
  | {
      kind: 'cue';
      cue: string;
      element?: Element;
      startTime: number;
      duration: number;
      samples: Float32Array;
      sampleRate: number;
    }
  | {
      kind: 'follow';
      sound: FollowName;
      startTime: number;
      duration: number;
      levels: readonly number[];
    }
  | { kind: 'level'; sound: FollowName; element?: Element; time: number; level: number };

export type SoundListener = (event: SoundEvent) => void;
