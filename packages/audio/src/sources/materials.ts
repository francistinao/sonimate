export type MaterialName =
  | 'wood'
  | 'plastic'
  | 'glass'
  | 'metal'
  | 'paper'
  | 'cloth'
  | 'rubber'
  | 'water'
  | 'air'
  | 'tick'
  | 'bell';

export interface Mode {
  hz: number;
  gain: number;
  decaySeconds: number;
}

export interface Material {
  modes: readonly Mode[];
  noise: { gain: number; decaySeconds: number; texture: number };
  attackSeconds: number;
  tailSeconds: number;
  level: number;
  width: number;
  glide?: { toRatio: number; timeSeconds: number };
}

export const materials: Readonly<Record<MaterialName, Material>> = {
  wood: {
    modes: [
      { hz: 410, gain: 1, decaySeconds: 0.03 },
      { hz: 960, gain: 0.45, decaySeconds: 0.016 },
      { hz: 1470, gain: 0.18, decaySeconds: 0.009 },
    ],
    noise: { gain: 0.3, decaySeconds: 0.003, texture: 0.85 },
    attackSeconds: 0.0006,
    tailSeconds: 0.09,
    level: 0.9,
    width: 0.2,
  },
  plastic: {
    modes: [
      { hz: 640, gain: 1, decaySeconds: 0.024 },
      { hz: 1210, gain: 0.4, decaySeconds: 0.012 },
      { hz: 1560, gain: 0.2, decaySeconds: 0.008 },
    ],
    noise: { gain: 0.3, decaySeconds: 0.0025, texture: 0.82 },
    attackSeconds: 0.0005,
    tailSeconds: 0.075,
    level: 0.8,
    width: 0.2,
  },
  glass: {
    modes: [
      { hz: 1180, gain: 1, decaySeconds: 0.16 },
      { hz: 1530, gain: 0.45, decaySeconds: 0.1 },
      { hz: 2380, gain: 0.12, decaySeconds: 0.04 },
    ],
    noise: { gain: 0.2, decaySeconds: 0.002, texture: 0.8 },
    attackSeconds: 0.0004,
    tailSeconds: 0.32,
    level: 0.4,
    width: 0.35,
  },
  metal: {
    modes: [
      { hz: 760, gain: 1, decaySeconds: 0.11 },
      { hz: 1290, gain: 0.55, decaySeconds: 0.08 },
      { hz: 2070, gain: 0.2, decaySeconds: 0.04 },
    ],
    noise: { gain: 0.25, decaySeconds: 0.002, texture: 0.8 },
    attackSeconds: 0.0004,
    tailSeconds: 0.24,
    level: 0.5,
    width: 0.3,
  },
  paper: {
    modes: [
      { hz: 330, gain: 0.3, decaySeconds: 0.012 },
      { hz: 880, gain: 0.2, decaySeconds: 0.008 },
    ],
    noise: { gain: 1, decaySeconds: 0.018, texture: 0.92 },
    attackSeconds: 0.0005,
    tailSeconds: 0.07,
    level: 0.7,
    width: 0.4,
  },
  cloth: {
    modes: [
      { hz: 240, gain: 0.6, decaySeconds: 0.02 },
      { hz: 520, gain: 0.3, decaySeconds: 0.012 },
    ],
    noise: { gain: 0.8, decaySeconds: 0.009, texture: 0.95 },
    attackSeconds: 0.0005,
    tailSeconds: 0.06,
    level: 0.8,
    width: 0.35,
  },
  rubber: {
    modes: [
      { hz: 260, gain: 1, decaySeconds: 0.018 },
      { hz: 590, gain: 0.35, decaySeconds: 0.01 },
    ],
    noise: { gain: 0.2, decaySeconds: 0.003, texture: 0.9 },
    attackSeconds: 0.0008,
    tailSeconds: 0.06,
    level: 0.95,
    width: 0.15,
    glide: { toRatio: 0.97, timeSeconds: 0.03 },
  },
  water: {
    modes: [
      { hz: 720, gain: 1, decaySeconds: 0.025 },
      { hz: 1100, gain: 0.25, decaySeconds: 0.012 },
    ],
    noise: { gain: 0.15, decaySeconds: 0.003, texture: 0.88 },
    attackSeconds: 0.0005,
    tailSeconds: 0.08,
    level: 0.75,
    width: 0.3,
    glide: { toRatio: 1.05, timeSeconds: 0.04 },
  },
  air: {
    modes: [{ hz: 260, gain: 0.25, decaySeconds: 0.015 }],
    noise: { gain: 1, decaySeconds: 0.005, texture: 0.9 },
    attackSeconds: 0.0005,
    tailSeconds: 0.11,
    level: 0.55,
    width: 0.6,
  },
  tick: {
    modes: [
      { hz: 1320, gain: 1, decaySeconds: 0.006 },
      { hz: 880, gain: 0.4, decaySeconds: 0.008 },
    ],
    noise: { gain: 0.35, decaySeconds: 0.0015, texture: 0.8 },
    attackSeconds: 0.0003,
    tailSeconds: 0.035,
    level: 0.6,
    width: 0.1,
  },
  bell: {
    modes: [
      { hz: 880, gain: 1, decaySeconds: 0.3 },
      { hz: 1320, gain: 0.35, decaySeconds: 0.22 },
      { hz: 2210, gain: 0.12, decaySeconds: 0.1 },
    ],
    noise: { gain: 0.1, decaySeconds: 0.002, texture: 0.8 },
    attackSeconds: 0.0004,
    tailSeconds: 0.5,
    level: 0.35,
    width: 0.4,
  },
};
