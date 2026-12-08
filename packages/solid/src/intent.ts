import { getOwner, onCleanup } from 'solid-js';
import {
  type AnyIntentControls,
  type AnyIntentOptions,
  attachIntent,
  type IntentName,
} from 'sonimate/intents';

export type IntentRef = ((element: HTMLElement) => void) & {
  play(): Promise<void>;
  show(): Promise<void>;
  hide(): Promise<void>;
};

export function intent(name: IntentName, options?: AnyIntentOptions): IntentRef {
  let controls: AnyIntentControls | null = null;
  const ref = (element: HTMLElement) => {
    const attached = attachIntent(name, element, options);
    controls = attached;
    if (!getOwner()) return;
    onCleanup(() => {
      attached.dispose();
      if (controls === attached) controls = null;
    });
  };
  return Object.assign(ref, {
    play: () => controls?.play?.() ?? Promise.resolve(),
    show: () => controls?.show?.() ?? Promise.resolve(),
    hide: () => controls?.hide?.() ?? Promise.resolve(),
  });
}
