import { describe, expect, it } from 'vitest';
import { rangeProgress } from './scroll-progress.ts';

const view = { scrollTop: 0, height: 800, scrollHeight: 3000 };

describe('rangeProgress', () => {
  it('maps enter-exit from entering at the bottom to leaving at the top', () => {
    expect(rangeProgress('enter-exit', { top: 800, height: 200 }, view)).toBe(0);
    expect(rangeProgress('enter-exit', { top: -200, height: 200 }, view)).toBe(1);
    expect(rangeProgress('enter-exit', { top: 300, height: 200 }, view)).toBe(0.5);
  });

  it('clamps outside the range', () => {
    expect(rangeProgress('enter-exit', { top: 1200, height: 200 }, view)).toBe(0);
    expect(rangeProgress('enter-exit', { top: -900, height: 200 }, view)).toBe(1);
  });

  it('maps start-end across the whole scroller', () => {
    const box = { top: 0, height: 0 };
    expect(rangeProgress('start-end', box, view)).toBe(0);
    expect(rangeProgress('start-end', box, { ...view, scrollTop: 2200 })).toBe(1);
    expect(rangeProgress('start-end', box, { ...view, scrollTop: 1100 })).toBe(0.5);
  });

  it('reads zero when nothing scrolls', () => {
    expect(
      rangeProgress(
        'start-end',
        { top: 0, height: 0 },
        { scrollTop: 0, height: 800, scrollHeight: 800 },
      ),
    ).toBe(0);
  });
});
