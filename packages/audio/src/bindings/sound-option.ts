import type { CueName } from '../palette/types.ts';

export type CueRef = CueName | { cue: CueName; gainDb?: number; pitch?: number };

export interface SoundOption {
  start?: CueRef;
  settle?: CueRef;
  at?: readonly { progress: number; cue: CueRef }[];
  cross?: { values: readonly number[]; cue: CueRef };
  impact?: CueRef;
  follow?: { sound: 'friction'; gainBy?: 'speed'; pitchBy?: 'speed' };
}
