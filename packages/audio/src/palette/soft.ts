import type { Palette } from './types.ts';

export const soft: Palette = {
  name: 'soft',
  cues: {
    tap: {
      strikes: [{ material: 'wood', atSeconds: 0, pitch: 1.1, gain: 0.8 }],
      category: 'feedback',
      cooldownMs: 30,
      maxVoices: 4,
    },
    press: {
      strikes: [{ material: 'plastic', atSeconds: 0, pitch: 0.9 }],
      category: 'feedback',
      cooldownMs: 30,
      maxVoices: 4,
    },
    release: {
      strikes: [{ material: 'plastic', atSeconds: 0, pitch: 1.12, gain: 0.7 }],
      category: 'feedback',
      cooldownMs: 30,
      maxVoices: 4,
    },
    toggleOn: {
      strikes: [
        { material: 'plastic', atSeconds: 0, pitch: 1.15 },
        { material: 'tick', atSeconds: 0.03, pitch: 1, gain: 0.4 },
      ],
      category: 'feedback',
      cooldownMs: 40,
      maxVoices: 2,
    },
    toggleOff: {
      strikes: [
        { material: 'plastic', atSeconds: 0, pitch: 0.85 },
        { material: 'tick', atSeconds: 0.03, pitch: 0.8, gain: 0.4 },
      ],
      category: 'feedback',
      cooldownMs: 40,
      maxVoices: 2,
    },
    open: {
      strikes: [
        { material: 'cloth', atSeconds: 0 },
        { material: 'wood', atSeconds: 0.04, pitch: 1.2, gain: 0.5 },
      ],
      category: 'motion',
      cooldownMs: 80,
      maxVoices: 2,
    },
    close: {
      strikes: [
        { material: 'wood', atSeconds: 0, pitch: 0.85 },
        { material: 'cloth', atSeconds: 0.02, gain: 0.6 },
      ],
      category: 'motion',
      cooldownMs: 80,
      maxVoices: 2,
    },
    notify: {
      strikes: [
        { material: 'glass', atSeconds: 0, pitch: 1 },
        { material: 'glass', atSeconds: 0.09, pitch: 1.26, gain: 0.7 },
      ],
      category: 'notification',
      cooldownMs: 400,
      maxVoices: 1,
    },
    success: {
      strikes: [
        { material: 'plastic', atSeconds: 0, pitch: 1 },
        { material: 'glass', atSeconds: 0.07, pitch: 1.12, gain: 0.6 },
      ],
      category: 'notification',
      cooldownMs: 300,
      maxVoices: 1,
    },
    error: {
      strikes: [
        { material: 'rubber', atSeconds: 0, pitch: 0.9 },
        { material: 'rubber', atSeconds: 0.09, pitch: 0.8, gain: 0.8 },
      ],
      category: 'notification',
      cooldownMs: 300,
      maxVoices: 1,
    },
    detent: {
      strikes: [{ material: 'tick', atSeconds: 0, pitch: 1, gain: 0.6 }],
      category: 'motion',
      cooldownMs: 25,
      maxVoices: 4,
    },
    drop: {
      strikes: [
        { material: 'rubber', atSeconds: 0, pitch: 1 },
        { material: 'cloth', atSeconds: 0.005, gain: 0.5 },
      ],
      category: 'motion',
      cooldownMs: 60,
      maxVoices: 2,
    },
    tick: {
      strikes: [{ material: 'tick', atSeconds: 0, pitch: 1.1, gain: 0.7 }],
      category: 'motion',
      cooldownMs: 20,
      maxVoices: 6,
    },
  },
  follow: {
    friction: { material: 'air', bandHz: [400, 1800], q: 0.8, gain: 0.25 },
  },
};
