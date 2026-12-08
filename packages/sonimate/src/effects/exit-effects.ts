import { easeInBack, easeInCubic, easeInOutCubic, easeInQuad } from '@sonimate/core';
import type { ExitEffect } from './types.ts';

const flat = { translate: '0px 0px' };

export const fadeOut: ExitEffect = {
  name: 'fadeOut',
  kind: 'exit',
  values: { opacity: 0 },
  transition: { type: 'tween', duration: 0.2, ease: easeInQuad },
  sound: [],
};

export const fadeOutDown: ExitEffect = {
  name: 'fadeOutDown',
  kind: 'exit',
  values: { opacity: 0, translate: '0px 16px' },
  rest: flat,
  transition: { type: 'tween', duration: 0.25, ease: easeInQuad },
  sound: [],
};

export const slideOutLeft: ExitEffect = {
  name: 'slideOutLeft',
  kind: 'exit',
  values: { opacity: 0, translate: '-48px 0px' },
  rest: flat,
  transition: { type: 'tween', duration: 0.28, ease: easeInCubic },
  sound: [{ cue: 'swipe', travel: 'left', gainDb: -3 }],
};

export const slideOutRight: ExitEffect = {
  name: 'slideOutRight',
  kind: 'exit',
  values: { opacity: 0, translate: '48px 0px' },
  rest: flat,
  transition: { type: 'tween', duration: 0.28, ease: easeInCubic },
  sound: [{ cue: 'swipe', travel: 'right', gainDb: -3 }],
};

export const scaleOut: ExitEffect = {
  name: 'scaleOut',
  kind: 'exit',
  values: { opacity: 0, scale: 0.9 },
  transition: { type: 'tween', duration: 0.2, ease: easeInQuad },
  sound: [{ cue: 'plop', gainDb: -4 }],
};

export const popOut: ExitEffect = {
  name: 'popOut',
  kind: 'exit',
  values: { opacity: 0, scale: 0.5 },
  transition: { type: 'tween', duration: 0.25, ease: easeInBack },
  sound: [{ cue: 'pop' }],
};

export const fallAway: ExitEffect = {
  name: 'fallAway',
  kind: 'exit',
  values: { opacity: 0, translate: '0px 60px', rotate: '8deg' },
  rest: flat,
  transition: { type: 'tween', duration: 0.4, ease: easeInBack },
  sound: [{ cue: 'swoosh', travel: 'down' }],
};

export const flipOut: ExitEffect = {
  name: 'flipOut',
  kind: 'exit',
  values: { opacity: 0, transform: 'perspective(800px) rotateX(90deg)' },
  rest: { transform: 'perspective(800px) rotateX(0deg)' },
  transition: { type: 'tween', duration: 0.35, ease: easeInCubic },
  sound: [{ cue: 'flip' }],
};

export const blurOut: ExitEffect = {
  name: 'blurOut',
  kind: 'exit',
  values: { opacity: 0, filter: 'blur(12px)' },
  rest: { filter: 'blur(0px)' },
  transition: { type: 'tween', duration: 0.3, ease: easeInQuad },
  sound: [{ cue: 'whoosh' }],
};

export const collapse: ExitEffect = {
  name: 'collapse',
  kind: 'exit',
  values: { opacity: 0, height: '0px' },
  transition: { type: 'tween', duration: 0.3, ease: easeInOutCubic },
  sound: [{ cue: 'zip', gainDb: -4 }],
};
