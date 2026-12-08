import {
  type AnyIntentControls,
  type AnyIntentOptions,
  attachIntent,
  type IntentNames,
} from 'sonimate/intents';
import type { Attachment } from 'svelte/attachments';

export type IntentAttachment = Attachment<HTMLElement> & {
  play(): Promise<void>;
  show(): Promise<void>;
  hide(): Promise<void>;
};

export function intent(names: IntentNames, options?: AnyIntentOptions): IntentAttachment {
  let controls: AnyIntentControls | null = null;
  const attachment: Attachment<HTMLElement> = (element) => {
    const attached = attachIntent(names, element, options);
    controls = attached;
    return () => {
      attached.dispose();
      if (controls === attached) controls = null;
    };
  };
  return Object.assign(attachment, {
    play: () => controls?.play?.() ?? Promise.resolve(),
    show: () => controls?.show?.() ?? Promise.resolve(),
    hide: () => controls?.hide?.() ?? Promise.resolve(),
  });
}
