import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { MotionValue } from 'sonimate';
import { describe, expect, it } from 'vitest';
import { useMotionValue } from './use-motion-value.ts';

const seen: MotionValue<number>[] = [];

function Probe({ tick }: { tick: number }) {
  seen.push(useMotionValue(4));
  return createElement('span', null, tick);
}

describe('useMotionValue', () => {
  it('keeps one motion value across renders', () => {
    const root = createRoot(document.createElement('div'));
    flushSync(() => root.render(createElement(Probe, { tick: 1 })));
    flushSync(() => root.render(createElement(Probe, { tick: 2 })));
    root.unmount();
    expect(seen[0]?.get()).toBe(4);
    expect(seen[1]).toBe(seen[0]);
  });
});
