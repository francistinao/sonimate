import { describeAdapterConformance } from '@sonimate/adapter-conformance';
import type { IntentOptions } from 'sonimate/intents';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import { intent } from './intent.ts';

describeAdapterConformance('svelte', () => {
  const sounds = recordSounds();
  const button = document.createElement('button');
  let key = '';
  let cleanup: (() => void) | undefined;
  const attach = (options: IntentOptions) => {
    key = JSON.stringify(options);
    const result = intent('press', options)(button);
    cleanup = typeof result === 'function' ? result : undefined;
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
        cleanup?.();
        attach(options);
      },
      async unmount() {
        cleanup?.();
        button.remove();
      },
    },
  };
});
