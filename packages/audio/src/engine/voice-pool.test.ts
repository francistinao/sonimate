import { describe, expect, it } from 'vitest';
import { createVoicePool } from './voice-pool.ts';

const always = () => true;

describe('voice pool', () => {
  it('hands back the oldest overlapping voice to steal once full', () => {
    const pool = createVoicePool<string>(2);
    expect(pool.add('a', always)).toBeNull();
    expect(pool.add('b', always)).toBeNull();
    expect(pool.add('c', always)).toBe('a');
    expect(pool.size).toBe(2);
    expect([...pool.items()]).toEqual(['b', 'c']);
  });

  it('never steals voices that do not overlap the new one', () => {
    const pool = createVoicePool<string>(1);
    pool.add('a', always);
    expect(pool.add('b', () => false)).toBeNull();
    expect(pool.size).toBe(2);
  });

  it('frees space when a voice ends', () => {
    const pool = createVoicePool<string>(1);
    pool.add('a', always);
    pool.remove('a');
    expect(pool.add('b', always)).toBeNull();
    expect(pool.size).toBe(1);
  });
});
