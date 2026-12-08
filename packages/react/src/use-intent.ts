import { type RefCallback, useLayoutEffect, useMemo, useRef } from 'react';
import {
  type AnyIntentControls,
  attachIntent,
  type IntentName,
  type IntentOptions,
} from 'sonimate/intents';

export type IntentRef<E extends HTMLElement> = RefCallback<E> & {
  play(): Promise<void>;
  show(): Promise<void>;
  hide(): Promise<void>;
};

export function useIntent<E extends HTMLElement>(
  name: IntentName,
  options?: IntentOptions,
): IntentRef<E> {
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });
  return useMemo(() => {
    let controls: AnyIntentControls | null = null;
    const ref: RefCallback<E> = (element) => {
      if (!element) return;
      const attached = attachIntent(name, element, latest.current);
      controls = attached;
      return () => {
        attached.dispose();
        if (controls === attached) controls = null;
      };
    };
    return Object.assign(ref, {
      play: () => controls?.play?.() ?? Promise.resolve(),
      show: () => controls?.show?.() ?? Promise.resolve(),
      hide: () => controls?.hide?.() ?? Promise.resolve(),
    });
  }, [name]);
}
