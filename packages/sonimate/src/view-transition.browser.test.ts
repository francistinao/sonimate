import { describe, expect, it } from 'vitest';
import { recordSounds } from '../test/record-sounds.ts';
import { viewTransition } from './view-transition.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('viewTransition', () => {
  it('rejects with the error an update throws and leaves nothing unhandled', async () => {
    recordSounds();
    const result = await viewTransition(() => {
      throw new Error('boom');
    }).then(
      () => 'resolved',
      (error: unknown) => String(error),
    );
    await wait(300);
    expect(result).toBe('Error: boom');
  });

  it('runs both updates when a second call cuts the first short', async () => {
    recordSounds();
    const log: string[] = [];
    const first = viewTransition(async () => {
      await wait(50);
      log.push('first');
    });
    const second = viewTransition(() => {
      log.push('second');
    });
    const results = await Promise.allSettled([first, second]);
    await wait(300);
    expect([...log].sort()).toEqual(['first', 'second']);
    expect(results.map((result) => result.status)).toEqual(['fulfilled', 'fulfilled']);
  });
});
