import { describe, expect, it } from 'vitest';
import { createBufferCache } from './buffer-cache.ts';

describe('buffer cache', () => {
  it('evicts the least recently used entry past its limit', () => {
    const cache = createBufferCache<number>(64);
    for (let index = 0; index < 64; index++) cache.set(`k${index}`, index);
    expect(cache.get('k0')).toBe(0);
    cache.set('k64', 64);
    expect(cache.get('k1')).toBeUndefined();
    expect(cache.get('k0')).toBe(0);
    expect(cache.size).toBe(64);
  });

  it('empties on clear', () => {
    const cache = createBufferCache<number>(2);
    cache.set('a', 1);
    cache.clear();
    expect(cache.get('a')).toBeUndefined();
  });
});
