import { describe, expect, it } from 'vitest';
import { motionEvents } from './motion-events.ts';

describe('motion events', () => {
  it('is one shared bus', () => {
    expect(motionEvents()).toBe(motionEvents());
  });

  it('delivers events until the listener is removed', () => {
    const seen: number[] = [];
    const off = motionEvents().on('settle', (event) => seen.push(event.id));
    motionEvents().emit('settle', { id: 7, element: null, atMs: 0 });
    off();
    motionEvents().emit('settle', { id: 8, element: null, atMs: 0 });
    expect(seen).toEqual([7]);
  });
});
