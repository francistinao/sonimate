import {
  easeOutBack,
  easeOutBounce,
  easeOutCubic,
  easeOutExpo,
  easeOutQuart,
} from '@sonimate/core';
import type { EnterEffect } from './types.ts';

const flat = { translate: '0px 0px' };

export const fadeIn: EnterEffect = {
  name: 'fadeIn',
  kind: 'enter',
  values: { opacity: 0 },
  transition: { type: 'tween', duration: 0.25, ease: easeOutCubic },
  sound: [],
};

export const fadeUp: EnterEffect = {
  name: 'fadeUp',
  kind: 'enter',
  values: { opacity: 0, translate: '0px 16px' },
  rest: flat,
  transition: { type: 'tween', duration: 0.35, ease: easeOutCubic },
  sound: [],
};

export const fadeDown: EnterEffect = {
  name: 'fadeDown',
  kind: 'enter',
  values: { opacity: 0, translate: '0px -16px' },
  rest: flat,
  transition: { type: 'tween', duration: 0.35, ease: easeOutCubic },
  sound: [],
};

export const slideInLeft: EnterEffect = {
  name: 'slideInLeft',
  kind: 'enter',
  values: { opacity: 0, translate: '-48px 0px' },
  rest: flat,
  transition: { type: 'tween', duration: 0.35, ease: easeOutQuart },
  sound: [{ cue: 'swipe', travel: 'right', gainDb: -3 }],
};

export const slideInRight: EnterEffect = {
  name: 'slideInRight',
  kind: 'enter',
  values: { opacity: 0, translate: '48px 0px' },
  rest: flat,
  transition: { type: 'tween', duration: 0.35, ease: easeOutQuart },
  sound: [{ cue: 'swipe', travel: 'left', gainDb: -3 }],
};

export const scaleIn: EnterEffect = {
  name: 'scaleIn',
  kind: 'enter',
  values: { opacity: 0, scale: 0.9 },
  transition: { type: 'tween', duration: 0.25, ease: easeOutCubic },
  sound: [{ cue: 'pop', gainDb: -6 }],
};

export const popIn: EnterEffect = {
  name: 'popIn',
  kind: 'enter',
  values: { opacity: 0, scale: 0.5 },
  transition: { type: 'spring', duration: 0.5, bounce: 0.35 },
  sound: [{ cue: 'pop' }],
};

export const dropIn: EnterEffect = {
  name: 'dropIn',
  kind: 'enter',
  values: { opacity: 0, translate: '0px -40px' },
  rest: flat,
  transition: { type: 'tween', duration: 0.45, ease: easeOutBounce },
  sound: [{ cue: 'thud', atSeconds: 0.16 }],
};

export const flipIn: EnterEffect = {
  name: 'flipIn',
  kind: 'enter',
  values: { opacity: 0, transform: 'perspective(800px) rotateX(-90deg)' },
  rest: { transform: 'perspective(800px) rotateX(0deg)' },
  transition: { type: 'tween', duration: 0.45, ease: easeOutBack },
  sound: [{ cue: 'flip' }],
};

export const blurIn: EnterEffect = {
  name: 'blurIn',
  kind: 'enter',
  values: { opacity: 0, filter: 'blur(12px)' },
  rest: { filter: 'blur(0px)' },
  transition: { type: 'tween', duration: 0.4, ease: easeOutCubic },
  sound: [{ cue: 'whoosh' }],
};

export const riseIn: EnterEffect = {
  name: 'riseIn',
  kind: 'enter',
  values: { opacity: 0, translate: '0px 40px', scale: 0.96, filter: 'blur(4px)' },
  rest: { ...flat, filter: 'blur(0px)' },
  transition: { type: 'tween', duration: 0.5, ease: easeOutExpo },
  sound: [{ cue: 'swoosh', travel: 'up' }],
};

export const reveal: EnterEffect = {
  name: 'reveal',
  kind: 'enter',
  values: { 'clip-path': 'inset(0% 100% 0% 0%)' },
  rest: { 'clip-path': 'inset(0% 0% 0% 0%)' },
  transition: { type: 'tween', duration: 0.45, ease: easeOutCubic },
  sound: [{ cue: 'swish', travel: 'right' }],
};
