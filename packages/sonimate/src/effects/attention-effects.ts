import { easeInOutSine, easeOutCubic, easeOutQuad } from '@sonimate/core';
import type { AttentionEffect } from './types.ts';

export const nudge: AttentionEffect = {
  name: 'nudge',
  kind: 'attention',
  values: { translate: ['0px 0px', '6px 0px', '0px 0px'] },
  transition: { type: 'tween', duration: 0.25, ease: easeOutQuad },
  sound: [{ cue: 'tap' }],
};

export const pulse: AttentionEffect = {
  name: 'pulse',
  kind: 'attention',
  values: { scale: [1, 1.06, 1] },
  transition: { type: 'tween', duration: 0.35, ease: easeInOutSine },
  sound: [{ cue: 'tick' }],
};

export const bounce: AttentionEffect = {
  name: 'bounce',
  kind: 'attention',
  values: { translate: ['0px 0px', '0px -14px', '0px 0px', '0px -6px', '0px 0px'] },
  transition: { type: 'tween', duration: 0.6, ease: easeOutQuad },
  sound: [{ cue: 'plop' }],
};

export const wobble: AttentionEffect = {
  name: 'wobble',
  kind: 'attention',
  values: {
    translate: ['0px 0px', '-12px 0px', '9px 0px', '-6px 0px', '3px 0px', '0px 0px'],
    rotate: ['0deg', '-4deg', '3deg', '-2deg', '1deg', '0deg'],
  },
  transition: { type: 'tween', duration: 0.6, ease: easeOutCubic },
  sound: [{ cue: 'stretch', gainDb: -4 }],
};

export const jello: AttentionEffect = {
  name: 'jello',
  kind: 'attention',
  values: { scale: ['1 1', '1.12 0.88', '0.92 1.08', '1.04 0.96', '0.99 1.01', '1 1'] },
  transition: { type: 'tween', duration: 0.6, ease: easeOutCubic },
  sound: [{ cue: 'plop' }],
};

export const heartbeat: AttentionEffect = {
  name: 'heartbeat',
  kind: 'attention',
  values: { scale: [1, 1.12, 1, 1.12, 1] },
  transition: { type: 'tween', duration: 0.6, times: [0, 0.15, 0.4, 0.55, 1] },
  sound: [{ cue: 'thud' }, { cue: 'thud', atSeconds: 0.33, gainDb: -3 }],
};

export const tada: AttentionEffect = {
  name: 'tada',
  kind: 'attention',
  values: {
    scale: [1, 0.92, 1.08, 1.08, 1.08, 1],
    rotate: ['0deg', '-3deg', '3deg', '-3deg', '3deg', '0deg'],
  },
  transition: { type: 'tween', duration: 0.7, ease: easeInOutSine },
  sound: [{ cue: 'shimmer' }],
};

export const wiggle: AttentionEffect = {
  name: 'wiggle',
  kind: 'attention',
  values: { rotate: ['0deg', '-4deg', '4deg', '-4deg', '4deg', '0deg'] },
  transition: { type: 'tween', duration: 0.4, ease: easeInOutSine },
  sound: [{ cue: 'tick', gainDb: -3 }],
};

export const flash: AttentionEffect = {
  name: 'flash',
  kind: 'attention',
  values: { opacity: [1, 0.2, 1, 0.2, 1] },
  transition: { type: 'tween', duration: 0.6, ease: easeInOutSine },
  sound: [],
};

export const glow: AttentionEffect = {
  name: 'glow',
  kind: 'attention',
  values: {
    filter: [
      'drop-shadow(0px 0px 0px rgb(255 190 60 / 0))',
      'drop-shadow(0px 0px 12px rgb(255 190 60 / 0.9))',
      'drop-shadow(0px 0px 0px rgb(255 190 60 / 0))',
    ],
  },
  transition: { type: 'tween', duration: 0.8, ease: easeInOutSine },
  sound: [{ cue: 'shimmer', gainDb: -4 }],
};
