import { type RefCallback, useMemo, useState } from 'react';
import {
  type AnyIntentControls,
  type AnyIntentOptions,
  attachIntent,
  type IntentNames,
  parseIntentNames,
} from 'sonimate/intents';

export type IntentRef<E extends HTMLElement> = RefCallback<E> & {
  play(): Promise<void>;
  show(): Promise<void>;
  hide(): Promise<void>;
};

export function useIntent<E extends HTMLElement>(
  names: IntentNames,
  options?: AnyIntentOptions,
): IntentRef<E> {
  const joined = typeof names === 'string' ? names : names.join(' ');
  const key = JSON.stringify(options ?? {});
  const [kept, setKept] = useState({ key, options });
  if (kept.key !== key) setKept({ key, options });
  const current = kept.key === key ? kept.options : options;
  return useMemo(() => {
    let controls: AnyIntentControls | null = null;
    const ref: RefCallback<E> = (element) => {
      if (!element) return;
      const attached = attachIntent(parseIntentNames(joined), element, current);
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
  }, [joined, current]);
}
