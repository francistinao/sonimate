import { describe, expect, it } from 'vitest';
import { clampSpring, nudge, readout, springOf } from './spring-handle.ts';

describe('spring handle', () => {
  it('reads presets and custom springs, and nothing from a tween', () => {
    expect(springOf('bouncy')).toEqual({ duration: 0.5, bounce: 0.3 });
    expect(springOf({ type: 'spring', duration: 0.4, bounce: 0.2 })).toEqual({
      duration: 0.4,
      bounce: 0.2,
    });
    expect(springOf({ type: 'tween', duration: 0.3 })).toBeNull();
  });

  it('clamps and rounds a spring dragged past its limits', () => {
    expect(clampSpring({ duration: -1, bounce: -0.2 })).toEqual({ duration: 0.15, bounce: 0 });
    expect(clampSpring({ duration: 3, bounce: 0.9 })).toEqual({ duration: 1.2, bounce: 0.6 });
    expect(clampSpring({ duration: 0.4567, bounce: 0.2049 })).toEqual({
      duration: 0.46,
      bounce: 0.2,
    });
  });

  it('nudges by small and big steps within the limits', () => {
    expect(nudge({ duration: 1.2, bounce: 0.6 }, 'ArrowRight', true)).toEqual({
      duration: 1.2,
      bounce: 0.6,
    });
    expect(nudge({ duration: 0.5, bounce: 0.3 }, 'ArrowUp', false).bounce).toBe(0.35);
    expect(nudge({ duration: 0.5, bounce: 0.3 }, 'ArrowLeft', true).duration).toBe(0.3);
    expect(nudge({ duration: 0.5, bounce: 0.1 }, 'ArrowDown', true).bounce).toBe(0);
  });

  it('describes the spring and its sound moments', () => {
    expect(readout({ duration: 0.52, bounce: 0.3 }, 0.85, ['start'])).toBe(
      '0.52 s · bounce 0.30 · settles 0.85 s · sound at start',
    );
    expect(readout({ duration: 0.5, bounce: 0 }, 0.5, ['start', { at: 0.5 }])).toBe(
      '0.50 s · bounce 0.00 · settles 0.50 s · sound at start, at 50 %',
    );
  });
});
