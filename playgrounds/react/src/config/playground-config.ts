import {
  type AudioOptions,
  type CueName,
  type Easing,
  easingCurves,
  easings,
  type Keyframe,
  type Transition,
} from 'sonimate';
import { type EnterEffect, type ExitEffect, fallAway, popIn } from 'sonimate/effects';
import type { DragIntentOptions, IntentOptions } from 'sonimate/intents';

const easeTable = { ...easings, ...easingCurves };
export type EaseName = keyof typeof easeTable;
export const easeNames: readonly EaseName[] = Object.keys(easeTable).filter(
  (name): name is EaseName => name in easeTable,
);
const easeOf = (name: EaseName): Easing => easeTable[name];

export const transitionModes = ['intent', 'smooth', 'snappy', 'bouncy', 'spring', 'tween'] as const;
export type TransitionMode = (typeof transitionModes)[number];

export const presenceStyleNames = ['fade', 'scale', 'slide', 'popIn + fallAway'] as const;
export type PresenceStyle = (typeof presenceStyleNames)[number];

export type HoverCue = CueName | 'none';

export interface PlaygroundConfig {
  audio: {
    volume: number;
    muted: boolean;
    feedback: number;
    motion: number;
    notification: number;
    latencyOffsetMs: number;
  };
  motion: {
    mode: TransitionMode;
    springDuration: number;
    bounce: number;
    tweenDuration: number;
    ease: EaseName;
  };
  intent: { sound: boolean; motion: boolean };
  drag: {
    axis: 'x' | 'y' | 'both';
    elastic: boolean;
    momentum: boolean;
    snap: boolean;
    reducedMotion: 'user' | 'always' | 'never';
  };
  enter: { stagger: number };
  icon: { trigger: 'click' | 'hover' | 'manual' };
  presence: { style: PresenceStyle };
  hover: { scale: number; lift: number; cue: HoverCue; gainDb: number };
}

export const defaultConfig: PlaygroundConfig = {
  audio: { volume: 1, muted: false, feedback: 1, motion: 1, notification: 1, latencyOffsetMs: 0 },
  motion: {
    mode: 'intent',
    springDuration: 0.5,
    bounce: 0.15,
    tweenDuration: 0.3,
    ease: 'easeOut',
  },
  intent: { sound: true, motion: true },
  drag: { axis: 'both', elastic: true, momentum: true, snap: true, reducedMotion: 'user' },
  enter: { stagger: 0.04 },
  icon: { trigger: 'click' },
  presence: { style: 'scale' },
  hover: { scale: 1.03, lift: 4, cue: 'tap', gainDb: -8 },
};

export function transitionOf(motion: PlaygroundConfig['motion']): Transition | undefined {
  switch (motion.mode) {
    case 'intent':
      return undefined;
    case 'spring':
      return { type: 'spring', duration: motion.springDuration, bounce: motion.bounce };
    case 'tween':
      return { type: 'tween', duration: motion.tweenDuration, ease: easeOf(motion.ease) };
    default:
      return motion.mode;
  }
}

export function intentOptionsOf(config: PlaygroundConfig): IntentOptions {
  const transition = transitionOf(config.motion);
  return {
    ...(transition ? { transition } : {}),
    ...(config.intent.sound ? {} : { sound: false }),
    ...(config.intent.motion ? {} : { motion: false }),
  };
}

export function audioOptionsOf(audio: PlaygroundConfig['audio']): Omit<AudioOptions, 'context'> {
  return {
    volume: audio.volume,
    muted: audio.muted,
    categories: {
      feedback: audio.feedback,
      motion: audio.motion,
      notification: audio.notification,
    },
    latencyOffsetMs: audio.latencyOffsetMs,
  };
}

export interface DragArea {
  width: number;
  height: number;
}

export function dragOptionsOf(config: PlaygroundConfig, area: DragArea): DragIntentOptions {
  const { drag } = config;
  return {
    ...(drag.axis === 'both' ? {} : { axis: drag.axis }),
    bounds: { left: 0, right: area.width, top: 0, bottom: area.height },
    elastic: drag.elastic,
    momentum: drag.momentum,
    ...(drag.snap ? { snap: { x: [0, area.width / 2, area.width], y: [0, area.height] } } : {}),
    reducedMotion: drag.reducedMotion,
    ...(config.intent.sound ? {} : { sound: false }),
  };
}

type PresenceValues = Readonly<Record<string, Keyframe>>;

export const presenceStyles: Readonly<
  Record<PresenceStyle, { enter: PresenceValues | EnterEffect; exit: PresenceValues | ExitEffect }>
> = {
  fade: { enter: { opacity: 0 }, exit: { opacity: 0 } },
  scale: { enter: { opacity: 0, scale: 0.96 }, exit: { opacity: 0, scale: 0.96 } },
  slide: {
    enter: { opacity: 0, translate: '0px 12px' },
    exit: { opacity: 0, translate: '0px 12px' },
  },
  'popIn + fallAway': { enter: popIn, exit: fallAway },
};

export function describeOptions(value: unknown, ease: EaseName): string {
  return JSON.stringify(
    value,
    (_, entry: unknown) => (typeof entry === 'function' ? `easings.${ease}` : entry),
    2,
  );
}
