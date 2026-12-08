export { animate, releaseKeys } from './animation/animate.ts';
export { toLinearEasing } from './animation/linear-easing.ts';
export { predictDuration } from './animation/transition.ts';
export type { AnimationControls, AnimationOptions, Transition } from './animation/types.ts';
export {
  type MotionEndEvent,
  type MotionEventMap,
  type MotionEvents,
  type MotionRetimeEvent,
  type MotionStartEvent,
  motionEvents,
} from './events/motion-events.ts';
export { type Clock, rafClock } from './frameloop/clock.ts';
export {
  createFrameLoop,
  defaultFrameLoop,
  type FrameInfo,
  type FrameLoop,
  type Phase,
} from './frameloop/frame-loop.ts';
export { createManualClock, type ManualClock } from './frameloop/manual-clock.ts';
export { type EasingCurveName, easingCurves } from './generators/easing-curve-table.ts';
export * from './generators/easing-curves.ts';
export { cubicBezier, type Easing, easings, steps } from './generators/easings.ts';
export { type InertiaOptions, inertia, projectInertia } from './generators/inertia.ts';
export { type SpringOptions, spring, springPhysics } from './generators/spring.ts';
export { type SpringParams, springPresets } from './generators/spring-presets.ts';
export { type TweenOptions, tween } from './generators/tween.ts';
export type { Generator, GeneratorState, Peak } from './generators/types.ts';
export { toCssName, writeStyle } from './targets/dom-style.ts';
export { defineTarget, resolveTarget } from './targets/registry.ts';
export type { Keyframe, Target } from './targets/types.ts';
export { isColor, mixColor } from './utils/color.ts';
export { clamp, mix, progress } from './utils/math.ts';
export {
  assertCompatible,
  formatValue,
  type ParsedValue,
  parseValue,
} from './utils/parse-value.ts';
export { prefersReducedMotion } from './utils/reduced-motion.ts';
export { type MotionValue, type MotionValueEvent, motionValue } from './value/motion-value.ts';
