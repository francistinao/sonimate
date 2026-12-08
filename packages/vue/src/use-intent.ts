import {
  type AnyIntentControls,
  type AnyIntentOptions,
  attachIntent,
  type IntentName,
} from 'sonimate/intents';
import { type Ref, watch } from 'vue';

export interface IntentHandle {
  play(): Promise<void>;
  show(): Promise<void>;
  hide(): Promise<void>;
}

export function useIntent(
  target: Readonly<Ref<HTMLElement | null>>,
  name: IntentName,
  options?: AnyIntentOptions,
): IntentHandle {
  let controls: AnyIntentControls | null = null;
  watch(
    target,
    (element, _, onCleanup) => {
      if (!element) return;
      const attached = attachIntent(name, element, options);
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
