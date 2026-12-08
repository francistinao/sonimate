import { describe, expect, it } from 'vitest';
import { createVoicePool } from './voice-pool.ts';

describe('voice pool', () => {
  it('hands back the oldest voice to steal once full', () => {
    const pool = createVoicePool<string>(2);
    expect(pool.add('a')).toBeNull();
    expect(pool.add('b')).toBeNull();
    expect(pool.add('c')).toBe('a');
    expect(pool.size).toBe(2);
    expect([...pool.items()]).toEqual(['b', 'c']);
  });

  it('frees space when a voice ends', () => {
    const pool = createVoicePool<string>(1);
    pool.add('a');
    pool.remove('a');
    expect(pool.add('b')).toBeNull();
    expect(pool.size).toBe(1);
  });
});
