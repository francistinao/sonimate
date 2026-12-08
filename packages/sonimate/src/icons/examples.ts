import { easings, type Transition } from '@sonimate/core';
import type { Choreography } from './choreography.ts';

const settle = (duration: number): Transition => ({
  type: 'tween',
  duration,
  ease: easings.easeOut,
});

export const bell: Choreography = {
  name: 'icon:bell',
  duration: 0.8,
  parts: {
    bell: {
      keyframes: { rotate: ['0deg', '16deg', '-12deg', '7deg', '-3deg', '0deg'] },
      transition: settle(0.8),
      origin: '50% 0%',
    },
    clapper: {
      keyframes: { translate: ['0px 0px', '-1.5px 0px', '1.2px 0px', '-0.6px 0px', '0px 0px'] },
      transition: settle(0.72),
      delay: 0.05,
    },
  },
  strikes: [
    { material: 'bell', atSeconds: 0.02, gain: 0.8 },
    { material: 'bell', atSeconds: 0.26, pitch: 1.03, gain: 0.35 },
  ],
};

export const heart: Choreography = {
  name: 'icon:heart',
  duration: 0.5,
  parts: {
    heart: {
      keyframes: { scale: [1, 0.86, 1.18, 0.96, 1] },
      transition: settle(0.5),
      origin: '50% 50%',
    },
  },
  strikes: [
    { material: 'tick', atSeconds: 0, gain: 0.4 },
    { material: 'rubber', atSeconds: 0.09, pitch: 1.1, gain: 0.7 },
  ],
};

export const check: Choreography = {
  name: 'icon:check',
  duration: 0.4,
  parts: {
    check: {
      keyframes: { opacity: [0, 1, 1], scale: [0.6, 1.15, 1] },
      transition: settle(0.4),
      origin: '50% 50%',
    },
  },
  strikes: [
    { material: 'tick', atSeconds: 0, gain: 0.5 },
    { material: 'glass', atSeconds: 0.1, pitch: 1.2, gain: 0.45 },
  ],
};

export const trash: Choreography = {
  name: 'icon:trash',
  duration: 0.65,
  parts: {
    lid: {
      keyframes: { rotate: ['0deg', '-24deg', '-24deg', '0deg'] },
      transition: settle(0.6),
      origin: '0% 100%',
    },
    can: {
      keyframes: { translate: ['0px 0px', '0px 0px', '0px 1.5px', '0px 0px'] },
      transition: settle(0.65),
    },
  },
  strikes: [
    { material: 'plastic', atSeconds: 0.04, gain: 0.45 },
    { material: 'metal', atSeconds: 0.42, pitch: 0.9, gain: 0.7 },
  ],
};

export const send: Choreography = {
  name: 'icon:send',
  duration: 0.7,
  parts: {
    plane: {
      keyframes: {
        translate: ['0px 0px', '-2px 2px', '10px -10px', '-10px 10px', '0px 0px'],
        opacity: [1, 1, 0, 0, 1],
      },
      transition: settle(0.7),
    },
  },
  strikes: [
    { material: 'air', atSeconds: 0.12, gain: 0.6 },
    { material: 'paper', atSeconds: 0.55, gain: 0.35 },
  ],
};

export const bookmark: Choreography = {
  name: 'icon:bookmark',
  duration: 0.45,
  parts: {
    bookmark: {
      keyframes: {
        translate: ['0px 0px', '0px -3px', '0px 1px', '0px 0px'],
        scale: [1, 1.06, 0.97, 1],
      },
      transition: settle(0.45),
      origin: '50% 0%',
    },
  },
  strikes: [
    { material: 'cloth', atSeconds: 0, gain: 0.5 },
    { material: 'paper', atSeconds: 0.2, gain: 0.4 },
  ],
};
