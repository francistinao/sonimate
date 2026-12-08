import { describe, expect, it } from 'vitest';
import { createApp, h, ref } from 'vue';
import { type AnimateFunction, useAnimate } from './use-animate.ts';

describe('useAnimate', () => {
  it('animates the target and stops running animations on unmount', async () => {
    const holder: { run: AnimateFunction | null } = { run: null };
    const container = document.createElement('div');
    document.body.append(container);
    const app = createApp({
      setup() {
        const element = ref<HTMLElement | null>(null);
        holder.run = useAnimate(element);
        return () => h('div', { ref: element });
      },
    });
    app.mount(container);
    const controls = holder.run?.({ opacity: 0.5 }, { transition: { type: 'tween', duration: 5 } });
    expect(controls).toBeTruthy();
    app.unmount();
    const outcome = await Promise.race([
      controls?.finished.then(() => 'stopped'),
      new Promise((resolve) => setTimeout(() => resolve('still running'), 200)),
    ]);
    expect(outcome).toBe('stopped');
    container.remove();
  });
});
