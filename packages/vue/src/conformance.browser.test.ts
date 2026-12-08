import { describeAdapterConformance } from '@sonimate/adapter-conformance';
import type { IntentOptions } from 'sonimate/intents';
import { type App, createApp, h, nextTick, shallowRef, withDirectives } from 'vue';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import { vSonimate } from './directive.ts';

describeAdapterConformance('vue', () => {
  const sounds = recordSounds();
  const container = document.createElement('div');
  const current = shallowRef<IntentOptions>({});
  let app: App | null = null;
  return {
    sounds,
    harness: {
      async mount(options) {
        current.value = options;
        document.body.append(container);
        app = createApp({
          render: () =>
            withDirectives(h('button', { type: 'button' }, 'Save'), [
              [vSonimate, { intent: 'press', ...current.value }],
            ]),
        });
        app.mount(container);
        const button = container.querySelector('button');
        if (!button) throw new Error('nothing rendered');
        return button;
      },
      async update(options) {
        current.value = { ...options };
        await nextTick();
      },
      async unmount() {
        app?.unmount();
        container.remove();
      },
    },
  };
});
