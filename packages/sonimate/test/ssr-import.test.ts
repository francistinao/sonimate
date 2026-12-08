import { describe, expect, it } from 'vitest';

describe('server-side import', () => {
  it('loads the built entry without DOM globals', async () => {
    expect(typeof globalThis.window).toBe('undefined');
    const entry = await import('../dist/index.js');
    expect(Object.keys(entry).length).toBeGreaterThan(0);
    expect(entry.onSound(() => {})).toBeTypeOf('function');
  });
});
