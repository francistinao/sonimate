import { scaleIn, scaleOut } from 'sonimate/effects';
import { describe, expect, it } from 'vitest';
import {
  createApp,
  defineComponent,
  h,
  nextTick,
  ref,
  Transition,
  vShow,
  withDirectives,
} from 'vue';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import { presenceHooks } from './presence-hooks.ts';

const quick = { type: 'tween', duration: 0.05 } as const;

describe('presenceHooks', () => {
  it('calls done after the enter and leave animations', async () => {
    const element = document.createElement('div');
    document.body.append(element);
    const hooks = presenceHooks({ enter: { opacity: 0 }, exit: { opacity: 0 }, transition: quick });
    const order: string[] = [];
    await new Promise<void>((resolve) =>
      hooks.onEnter(element, () => {
        order.push(`entered ${getComputedStyle(element).opacity}`);
        resolve();
      }),
    );
    await new Promise<void>((resolve) =>
      hooks.onLeave(element, () => {
        order.push(`left ${getComputedStyle(element).opacity}`);
        resolve();
      }),
    );
    expect(order).toEqual(['entered 1', 'left 0']);
    element.remove();
  });
});

describe('presenceHooks with v-show', () => {
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  it('shows the element again after a hide without an enter', async () => {
    const shown = ref(true);
    const hooks = presenceHooks({ exit: { opacity: 0 }, transition: quick });
    const App = defineComponent(
      () => () =>
        h(Transition, { css: false, ...hooks }, () =>
          withDirectives(h('p', { id: 'reused' }, 'hi'), [[vShow, shown.value]]),
        ),
    );
    const host = document.createElement('div');
    document.body.append(host);
    const app = createApp(App);
    app.mount(host);
    shown.value = false;
    await nextTick();
    await wait(200);
    shown.value = true;
    await nextTick();
    await wait(200);
    const element = host.querySelector('#reused');
    expect(element instanceof HTMLElement ? getComputedStyle(element).opacity : 'missing').toBe(
      '1',
    );
    app.unmount();
    host.remove();
  });
});

describe('presenceHooks with effects', () => {
  it('runs enter and exit effects with their sounds', async () => {
    const sounds = recordSounds();
    const element = document.createElement('div');
    document.body.append(element);
    const hooks = presenceHooks({ enter: scaleIn, exit: scaleOut, transition: quick });
    await new Promise<void>((resolve) => hooks.onEnter(element, resolve));
    expect(getComputedStyle(element).opacity).toBe('1');
    await new Promise<void>((resolve) => hooks.onLeave(element, resolve));
    expect(sounds.heard()).toEqual(['pop', 'plop']);
    element.remove();
  });
});
