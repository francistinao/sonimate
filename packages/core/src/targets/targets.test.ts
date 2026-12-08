import { describe, expect, it } from 'vitest';
import { createManualClock } from '../frameloop/manual-clock.ts';
import { motionValue } from '../value/motion-value.ts';
import { defineTarget, resolveTarget } from './registry.ts';

describe('targets', () => {
  it('writes plain objects in place', () => {
    const state = { x: 0, color: '#000' };
    const target = resolveTarget(state);
    target.write({ x: 5, color: '#fff' });
    expect(state).toEqual({ x: 5, color: '#fff' });
    expect(target.read('x')).toBe(5);
    expect(target.element).toBeNull();
    expect(target.supportsWaapi(['x'])).toBe(false);
  });

  it('drives motion values', () => {
    const value = motionValue(0, { clock: createManualClock() });
    const target = resolveTarget(value);
    target.write({ value: 3 });
    expect(value.get()).toBe(3);
    expect(target.read('value')).toBe(3);
  });

  it('lets custom targets take precedence', () => {
    const canvasThing = { kind: 'sprite', props: new Map<string, number>() };
    defineTarget(
      (candidate) => candidate === canvasThing,
      () => ({
        element: null,
        read: (key) => canvasThing.props.get(key) ?? 0,
        write: (values) => {
          for (const [key, value] of Object.entries(values))
            canvasThing.props.set(key, Number(value));
        },
        supportsWaapi: () => false,
      }),
    );
    resolveTarget(canvasThing).write({ alpha: 0.5 });
    expect(canvasThing.props.get('alpha')).toBe(0.5);
  });

  it('rejects things it cannot animate', () => {
    expect(() => resolveTarget(42)).toThrow(TypeError);
  });
});
