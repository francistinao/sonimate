import { describe, expect, it } from 'vitest';
import { prefersReducedMotion } from './reduced-motion.ts';

describe('prefersReducedMotion', () => {
  it('is false where matchMedia does not exist', () => {
    expect(prefersReducedMotion()).toBe(false);
  });
});
