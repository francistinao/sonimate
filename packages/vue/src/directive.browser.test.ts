import { afterEach, describe, expect, it } from 'vitest';
import { type App, createApp, h, nextTick, ref, withDirectives } from 'vue';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import { type SonimateBinding, vSonimate } from './directive.ts';

const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);
const down = (element: Element | null | undefined) =>
  element?.dispatchEvent(new PointerEvent('pointerdown'));
let app: App | null = null;

function mount(binding: () => SonimateBinding): HTMLElement {
  const container = document.createElement('div');
  document.body.append(container);
  app = createApp({
    render: () => withDirectives(h('button', { type: 'button' }, 'Save'), [[vSonimate, binding()]]),
  });
  app.mount(container);
  return container;
}

afterEach(() => {
  app?.unmount();
  app = null;
  document.body.replaceChildren();
});

describe('v-sonimate', () => {
  it('binds space separated intent names', async () => {
    const sounds = recordSounds();
    const container = mount(() => 'press success');
    down(container.querySelector('button'));
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press']);
  });

  it('binds a list of intents with options', async () => {
    const sounds = recordSounds();
    const container = mount(() => ({ intent: ['press', 'success'], sound: false }));
    down(container.querySelector('button'));
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });

  it('binds the named intent', async () => {
    const sounds = recordSounds();
    const container = mount(() => 'press');
    down(container.querySelector('button'));
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press']);
  });

  it('rebinds when the value changes', async () => {
    const sounds = recordSounds();
    const options = ref<SonimateBinding>({ intent: 'press' });
    const container = mount(() => options.value);
    options.value = { intent: 'press', sound: false };
    await nextTick();
    down(container.querySelector('button'));
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });

  it('keeps one binding when the value is equal', async () => {
    const sounds = recordSounds();
    const label = ref(0);
    const container = mount(() => {
      void label.value;
      return { intent: 'press' };
    });
    label.value += 1;
    await nextTick();
    down(container.querySelector('button'));
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press']);
  });

  it('disposes on unmount', async () => {
    const sounds = recordSounds();
    const container = mount(() => 'press');
    const button = container.querySelector('button');
    app?.unmount();
    app = null;
    down(button);
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });
});
