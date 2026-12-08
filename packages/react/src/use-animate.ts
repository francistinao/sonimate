import { type RefCallback, useCallback, useRef } from 'react';
import { type AnimationControls, type AnimationOptions, animate } from 'sonimate';
import type { Keyframes } from 'sonimate/intents';

export type AnimateFunction = (
  keyframes: Keyframes,
  options?: AnimationOptions,
) => AnimationControls | null;

export function useAnimate<E extends Element = HTMLElement>(): [RefCallback<E>, AnimateFunction] {
  const element = useRef<E | null>(null);
  const running = useRef(new Set<AnimationControls>());

  const ref = useCallback<RefCallback<E>>((node) => {
    element.current = node;
    return () => {
      for (const controls of running.current) controls.stop();
      running.current.clear();
      element.current = null;
    };
  }, []);

  const run = useCallback<AnimateFunction>((keyframes, options) => {
    if (!element.current) return null;
    const controls = animate(element.current, keyframes, options);
    running.current.add(controls);
    void controls.finished.then(() => running.current.delete(controls));
    return controls;
  }, []);

  return [ref, run];
}
