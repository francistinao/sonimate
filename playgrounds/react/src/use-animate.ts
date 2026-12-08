import {
  type AnimationControls,
  type AnimationOptions,
  animate,
  type Keyframe,
} from '@sonimate/core';
import { type RefCallback, useCallback, useRef } from 'react';

type Keyframes = Readonly<Record<string, Keyframe | readonly Keyframe[]>>;

export function useAnimate(): [
  RefCallback<HTMLElement>,
  (keyframes: Keyframes, options?: AnimationOptions) => AnimationControls | null,
] {
  const element = useRef<HTMLElement | null>(null);
  const running = useRef(new Set<AnimationControls>());

  const ref = useCallback<RefCallback<HTMLElement>>((node) => {
    element.current = node;
    return () => {
      for (const controls of running.current) controls.stop();
      running.current.clear();
      element.current = null;
    };
  }, []);

  const run = useCallback((keyframes: Keyframes, options?: AnimationOptions) => {
    if (!element.current) return null;
    const controls = animate(element.current, keyframes, options);
    running.current.add(controls);
    void controls.finished.then(() => running.current.delete(controls));
    return controls;
  }, []);

  return [ref, run];
}
