import { describe, expect, it } from 'vitest';
import { createManualClock } from '../frameloop/manual-clock.ts';
import { motionValue } from './motion-value.ts';

describe('motion value', () => {
  it('tracks velocity in units per second', () => {
    const clock = createManualClock();
    const x = motionValue(10, { clock });
    clock.advance(100);
    x.set(20);
    expect(x.get()).toBe(20);
    expect(x.getVelocity()).toBeCloseTo(100, 6);
  });

  it('reports zero velocity once it has been still for 50 ms', () => {
    const clock = createManualClock();
    const x = motionValue(0, { clock });
    clock.advance(16);
    x.set(16);
    clock.advance(60);
    expect(x.getVelocity()).toBe(0);
  });

  it('emits change only for new values and stops after unsubscribe', () => {
    const x = motionValue(0, { clock: createManualClock() });
    const seen: number[] = [];
    const off = x.on('change', (value) => seen.push(value));
    x.set(1);
    x.set(1);
    x.set(2);
    off();
    x.set(3);
    expect(seen).toEqual([1, 2]);
  });

  it('relays start and settle to listeners', () => {
    const x = motionValue(0, { clock: createManualClock() });
    const events: string[] = [];
    x.on('start', () => events.push('start'));
    x.on('settle', () => events.push('settle'));
    x.emit('start');
    x.emit('settle');
    expect(events).toEqual(['start', 'settle']);
  });

  it('has no velocity for strings', () => {
    const clock = createManualClock();
    const color = motionValue('#000', { clock });
    clock.advance(16);
    color.set('#fff');
    expect(color.getVelocity()).toBe(0);
  });
});
