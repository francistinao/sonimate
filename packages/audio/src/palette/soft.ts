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
    complete: {
      strikes: [
        { material: 'bell', atSeconds: 0, pitch: 1, gain: 0.7 },
        { material: 'bell', atSeconds: 0.08, pitch: 1.19, gain: 0.6 },
      ],
      category: 'notification',
      cooldownMs: 400,
      maxVoices: 1,
    },
    count: {
      strikes: [{ material: 'tick', atSeconds: 0, pitch: 1, gain: 0.35 }],
      category: 'feedback',
      cooldownMs: 45,
      maxVoices: 2,
    },
    hover: {
      strikes: [{ material: 'tick', atSeconds: 0, pitch: 1.3, gain: 0.25 }],
      category: 'feedback',
      cooldownMs: 60,
      maxVoices: 2,
    },
    tick: {
      strikes: [{ material: 'tick', atSeconds: 0, pitch: 1.1, gain: 0.7 }],
      category: 'motion',
      cooldownMs: 20,
      maxVoices: 6,
    },
    swoosh: {
      strikes: [
        {
          kind: 'sweep',
          atSeconds: 0,
          durationSeconds: 0.25,
          fromHz: 500,
          toHz: 1600,
          q: 1.4,
          peakAt: 0.4,
        },
      ],
      category: 'motion',
      cooldownMs: 60,
      maxVoices: 2,
    },
    swish: {
      strikes: [
        {
          kind: 'sweep',
          atSeconds: 0,
          durationSeconds: 0.15,
          fromHz: 900,
          toHz: 2200,
          q: 1.8,
          peakAt: 0.35,
        },
      ],
      category: 'motion',
      cooldownMs: 50,
      maxVoices: 3,
    },
    swipe: {
      strikes: [
        {
          kind: 'sweep',
          atSeconds: 0,
          durationSeconds: 0.2,
          fromHz: 1600,
          toHz: 600,
          q: 1.6,
          peakAt: 0.3,
        },
      ],
      category: 'motion',
      cooldownMs: 50,
      maxVoices: 3,
    },
    whoosh: {
      strikes: [
        {
          kind: 'sweep',
          atSeconds: 0,
          durationSeconds: 0.38,
          fromHz: 300,
          toHz: 900,
          q: 0.9,
          peakAt: 0.45,
          gain: 0.5,
        },
      ],
      category: 'motion',
      cooldownMs: 120,
      maxVoices: 2,
    },
    pop: {
      strikes: [
        { material: 'rubber', atSeconds: 0, pitch: 1.3 },
        { material: 'tick', atSeconds: 0.004, pitch: 1.2, gain: 0.35 },
      ],
      category: 'feedback',
      cooldownMs: 40,
      maxVoices: 3,
    },
    plop: {
      strikes: [{ material: 'water', atSeconds: 0, pitch: 0.8 }],
      category: 'feedback',
      cooldownMs: 40,
      maxVoices: 3,
    },
    flip: {
      strikes: [
        { material: 'paper', atSeconds: 0, pitch: 1.1 },
        { material: 'paper', atSeconds: 0.035, pitch: 1.25, gain: 0.6 },
      ],
      category: 'motion',
      cooldownMs: 60,
      maxVoices: 2,
    },
    thud: {
      strikes: [
        { material: 'cloth', atSeconds: 0, pitch: 0.7 },
        { material: 'wood', atSeconds: 0.003, pitch: 0.6, gain: 0.5 },
      ],
      category: 'motion',
      cooldownMs: 40,
      maxVoices: 3,
    },
    shimmer: {
      strikes: [
        { material: 'glass', atSeconds: 0, pitch: 1, gain: 0.5 },
        { material: 'glass', atSeconds: 0.04, pitch: 1.12, gain: 0.45 },
        { material: 'glass', atSeconds: 0.08, pitch: 1.26, gain: 0.4 },
      ],
      category: 'notification',
      cooldownMs: 300,
      maxVoices: 1,
    },
    zip: {
      strikes: [
        { material: 'tick', atSeconds: 0, pitch: 0.9, gain: 0.4 },
        { material: 'tick', atSeconds: 0.025, pitch: 1, gain: 0.4 },
        { material: 'tick', atSeconds: 0.05, pitch: 1.1, gain: 0.4 },
        { material: 'tick', atSeconds: 0.075, pitch: 1.2, gain: 0.4 },
        {
          kind: 'sweep',
          atSeconds: 0,
          durationSeconds: 0.12,
          fromHz: 700,
          toHz: 1800,
          q: 1.5,
          peakAt: 0.6,
          gain: 0.6,
        },
      ],
      category: 'motion',
      cooldownMs: 80,
      maxVoices: 2,
    },
    pageTurn: {
      strikes: [
        { material: 'paper', atSeconds: 0, pitch: 0.9 },
        {
          kind: 'sweep',
          atSeconds: 0.02,
          durationSeconds: 0.18,
          fromHz: 600,
          toHz: 1500,
          q: 1.3,
          peakAt: 0.3,
          gain: 0.7,
        },
      ],
      category: 'motion',
      cooldownMs: 80,
      maxVoices: 2,
    },
    stretch: {
      strikes: [
        {
          kind: 'sweep',
          atSeconds: 0,
          durationSeconds: 0.3,
          fromHz: 250,
          toHz: 700,
          q: 1.6,
          peakAt: 0.7,
          gain: 0.6,
        },
        { material: 'rubber', atSeconds: 0.24, pitch: 0.8, gain: 0.5 },
      ],
      category: 'motion',
      cooldownMs: 150,
      maxVoices: 1,
    },
  },
  follow: {
    friction: { material: 'air', bandHz: [400, 1800], q: 0.8, gain: 0.25 },
  },
};
