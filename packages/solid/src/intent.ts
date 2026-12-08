import { getOwner, onCleanup } from 'solid-js';
import {
  type AnyIntentControls,
  type AnyIntentOptions,
  attachIntent,
  type IntentNames,
} from 'sonimate/intents';

export type IntentRef = ((element: HTMLElement) => void) & {
  play(): Promise<void>;
  show(): Promise<void>;
  hide(): Promise<void>;
};

export function intent(names: IntentNames, options?: AnyIntentOptions): IntentRef {
  const attached = new Set<AnyIntentControls>();
  let controls: AnyIntentControls | null = null;
  if (getOwner()) {
    onCleanup(() => {
      for (const entry of attached) entry.dispose();
      attached.clear();
      controls = null;
    });
  }
  const ref = (element: HTMLElement) => {
    controls = attachIntent(names, element, options);
    attached.add(controls);
  };
  return Object.assign(ref, {
    play: () => controls?.play?.() ?? Promise.resolve(),
    show: () => controls?.show?.() ?? Promise.resolve(),
    hide: () => controls?.hide?.() ?? Promise.resolve(),
  });
}
