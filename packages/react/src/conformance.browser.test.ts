import { describeAdapterConformance } from '@sonimate/adapter-conformance';
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import type { IntentOptions } from 'sonimate/intents';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import { useIntent } from './use-intent.ts';

function Bound({ options }: { options: IntentOptions }) {
  return createElement(
    'button',
    { type: 'button', ref: useIntent<HTMLButtonElement>('press', options) },
    'Save',
  );
}

describeAdapterConformance('react', () => {
  const sounds = recordSounds();
  const container = document.createElement('div');
  let root: Root | null = null;
  return {
    sounds,
    harness: {
      async mount(options) {
        document.body.append(container);
        root = createRoot(container);
        flushSync(() => root?.render(createElement(Bound, { options })));
        const button = container.querySelector('button');
        if (!button) throw new Error('nothing rendered');
        return button;
      },
      async update(options) {
        flushSync(() => root?.render(createElement(Bound, { options })));
      },
      async unmount() {
        root?.unmount();
        container.remove();
      },
    },
  };
});
