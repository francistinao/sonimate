import { describeAdapterConformance } from '@sonimate/adapter-conformance';
import { createRoot } from 'solid-js';
import type { IntentOptions } from 'sonimate/intents';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import { intent } from './intent.ts';

describeAdapterConformance('solid', () => {
  const sounds = recordSounds();
  const button = document.createElement('button');
  let key = '';
  let dispose: (() => void) | undefined;
  const attach = (options: IntentOptions) => {
    key = JSON.stringify(options);
    dispose = createRoot((disposeRoot) => {
      intent('press', options)(button);
      return disposeRoot;
    });
  };
  return {
    sounds,
    harness: {
      async mount(options) {
        document.body.append(button);
        attach(options);
        return button;
      },
      async update(options) {
        if (JSON.stringify(options) === key) return;
        dispose?.();
        attach(options);
      },
      async unmount() {
        dispose?.();
        button.remove();
      },
    },
  };
});
