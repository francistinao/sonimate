import { describe, expect, it } from 'vitest';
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
