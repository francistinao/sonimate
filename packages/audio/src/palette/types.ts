import type { Cue } from '../sources/cue.ts';
import type { Material, MaterialName } from '../sources/materials.ts';

export type CueName =
  | 'tap'
  | 'press'
  | 'release'
  | 'toggleOn'
  | 'toggleOff'
  | 'open'
  | 'close'
  | 'notify'
  | 'success'
  | 'error'
  | 'detent'
  | 'drop'
  | 'tick'
  | 'swoosh'
  | 'swish'
  | 'swipe'
  | 'whoosh'
  | 'pop'
  | 'plop'
  | 'flip'
  | 'thud'
  | 'shimmer'
  | 'zip'
  | 'pageTurn'
  | 'stretch'
  | 'hover'
  | 'complete'
  | 'count';

export type Category = 'feedback' | 'motion' | 'notification';

export interface PaletteCue {
  strikes: Cue;
  category: Category;
  cooldownMs: number;
  maxVoices: number;
}

export interface FollowSound {
  material: 'air';
  bandHz: readonly [number, number];
  q: number;
  gain: number;
}

export interface Palette {
  name: string;
  cues: Readonly<Record<CueName, PaletteCue>>;
  follow: { friction: FollowSound };
  materials?: Partial<Readonly<Record<MaterialName, Material>>>;
}
