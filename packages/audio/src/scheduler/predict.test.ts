import { spring, springPresets } from '@sonimate/core';
import { describe, expect, it } from 'vitest';
import { atProgress, crossings } from './predict.ts';

const smooth = () => spring({ from: 0, to: 100, ...springPresets.smooth });
const bouncy = () => spring({ from: 0, to: 100, ...springPresets.bouncy });

describe('motion predictions', () => {
  it('finds a smooth spring crossing halfway once', () => {
    const found = crossings(smooth(), [50]);
    expect(found).toHaveLength(1);
    expect(found[0]?.value).toBe(50);
    expect(found[0]?.speed).toBeGreaterThan(0);
  });

  it('finds a bouncy spring crossing its target again and again', () => {
    expect(crossings(bouncy(), [100]).length).toBeGreaterThanOrEqual(3);
    expect(crossings(smooth(), [100]).length).toBeLessThanOrEqual(1);
  });

  it('reports the time a progress point is reached', () => {
    const generator = smooth();
    let brute = 0;
    while (generator.next(brute).value < 50) brute += 0.00001;
    const predicted = atProgress(generator, 0, 100, 0.5);
    expect(predicted).not.toBeNull();
    expect(Math.abs((predicted ?? 0) - brute)).toBeLessThan(0.001);
    expect(atProgress(generator, 0, 100, 2)).toBeNull();
  });
});
