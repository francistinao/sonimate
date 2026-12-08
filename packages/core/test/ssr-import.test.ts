import { describe, expect, it } from 'vitest';

describe('server-side import', () => {
  it('loads the built entry without DOM globals', async () => {
    expect(typeof globalThis.window).toBe('undefined');
    const core = await import('../dist/index.js');
    expect(Object.keys(core).length).toBeGreaterThan(0);
  });
});
