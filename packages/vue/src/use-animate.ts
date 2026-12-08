import { type AnimationControls, type AnimationOptions, animate } from 'sonimate';
import type { Keyframes } from 'sonimate/intents';
import { onScopeDispose, type Ref } from 'vue';

export type AnimateFunction = (
  keyframes: Keyframes,
  options?: AnimationOptions,
) => AnimationControls | null;

export function useAnimate(target: Readonly<Ref<Element | null>>): AnimateFunction {
  const running = new Set<AnimationControls>();
  onScopeDispose(() => {
    for (const controls of running) controls.stop();
    running.clear();
  });
  return (keyframes, options) => {
    if (!target.value) return null;
    const controls = animate(target.value, keyframes, options);
    running.add(controls);
    void controls.finished.then(() => running.delete(controls));
    return controls;
  };
}
