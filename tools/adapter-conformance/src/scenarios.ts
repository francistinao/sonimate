import type { IntentOptions } from 'sonimate/intents';
import { describe, expect, it } from 'vitest';

export interface AdapterHarness {
  mount(options: IntentOptions): Promise<HTMLElement>;
  update(options: IntentOptions): Promise<void>;
  unmount(): Promise<void>;
}

export interface SoundLog {
  readonly calls: readonly { cue: string }[];
  settle(ms?: number): Promise<void>;
}

const pointer = (element: Element, type: string) =>
  element.dispatchEvent(new PointerEvent(type, { bubbles: true }));
const cues = (sounds: SoundLog) => sounds.calls.map((call) => call.cue);

export function describeAdapterConformance(
  adapter: string,
  setup: () => { harness: AdapterHarness; sounds: SoundLog },
): void {
  describe(`${adapter} adapter conformance`, () => {
    it('binds one press intent on mount', async () => {
      const { harness, sounds } = setup();
      const element = await harness.mount({});
      pointer(element, 'pointerdown');
      await sounds.settle(20);
      expect(cues(sounds)).toEqual(['press']);
      await harness.unmount();
    });

    it('keeps one binding when updated with equal options', async () => {
      const { harness, sounds } = setup();
      const element = await harness.mount({ transition: 'snappy' });
      await harness.update({ transition: 'snappy' });
      pointer(element, 'pointerdown');
      await sounds.settle(20);
      expect(cues(sounds)).toEqual(['press']);
      await harness.unmount();
    });

    it('applies changed options', async () => {
      const { harness, sounds } = setup();
      const element = await harness.mount({});
      await harness.update({ sound: false });
      pointer(element, 'pointerdown');
      await sounds.settle(20);
      expect(sounds.calls).toEqual([]);
      await harness.unmount();
    });

    it('lets a release interrupt a running press', async () => {
      const { harness, sounds } = setup();
      const element = await harness.mount({});
      pointer(element, 'pointerdown');
      await sounds.settle(30);
      pointer(element, 'pointerup');
      await sounds.settle(900);
      expect(cues(sounds)).toEqual(['press', 'release']);
      expect(getComputedStyle(element).scale).toMatch(/^(1|none)$/);
      await harness.unmount();
    });

    it('leaves the element silent after unmount', async () => {
      const { harness, sounds } = setup();
      const element = await harness.mount({});
      await harness.unmount();
      pointer(element, 'pointerdown');
      await sounds.settle(20);
      expect(sounds.calls).toEqual([]);
    });
  });
}
