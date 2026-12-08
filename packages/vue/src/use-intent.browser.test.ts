import { afterEach, describe, expect, it } from 'vitest';
import { type App, createApp, h, nextTick, ref } from 'vue';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import { type IntentHandle, useIntent } from './use-intent.ts';

let app: App | null = null;

afterEach(() => {
  app?.unmount();
  app = null;
  document.body.replaceChildren();
});

describe('useIntent', () => {
  it('attaches to the template ref and exposes its controls', async () => {
    const sounds = recordSounds();
    const holder: { sheet: IntentHandle | null } = { sheet: null };
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp({
      setup() {
        const element = ref<HTMLDialogElement | null>(null);
        holder.sheet = useIntent(element, 'open', {
          transition: { type: 'tween', duration: 0.01 },
        });
        return () => h('dialog', { ref: element }, 'Sheet');
      },
    });
    app.mount(container);
    await nextTick();
    await holder.sheet?.show();
    await sounds.settle(20);
    expect(container.querySelector('dialog')?.open).toBe(true);
    expect(sounds.calls.map((call) => call.cue)).toEqual(['open']);
  });

  it('detaches when the component unmounts', async () => {
    const sounds = recordSounds();
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp({
      setup() {
        const element = ref<HTMLButtonElement | null>(null);
        useIntent(element, 'press');
        return () => h('button', { ref: element, type: 'button' }, 'Save');
      },
    });
    app.mount(container);
    const button = container.querySelector('button');
    app.unmount();
    app = null;
    button?.dispatchEvent(new PointerEvent('pointerdown'));
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });
});
