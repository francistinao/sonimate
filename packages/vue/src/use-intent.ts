import {
  type AnyIntentControls,
  type AnyIntentOptions,
  attachIntent,
  type IntentNames,
} from 'sonimate/intents';
import { type Ref, watch } from 'vue';

export interface IntentHandle {
  play(): Promise<void>;
  show(): Promise<void>;
  hide(): Promise<void>;
}

export function useIntent(
  target: Readonly<Ref<HTMLElement | null>>,
  names: IntentNames,
  options?: AnyIntentOptions,
): IntentHandle {
  let controls: AnyIntentControls | null = null;
  watch(
    target,
    (element, _, onCleanup) => {
      if (!element) return;
      const attached = attachIntent(names, element, options);
      controls = attached;
      onCleanup(() => {
        attached.dispose();
        if (controls === attached) controls = null;
      });
    },
    { immediate: true, flush: 'post' },
  );
  return {
    play: () => controls?.play?.() ?? Promise.resolve(),
    show: () => controls?.show?.() ?? Promise.resolve(),
    hide: () => controls?.hide?.() ?? Promise.resolve(),
  };
}
