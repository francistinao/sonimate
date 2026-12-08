import { describe, expect, it } from 'vitest';
import { paletteFrom } from './palette.ts';

describe('paletteFrom', () => {
  it('keeps a stored crisp palette', () => {
    expect(paletteFrom('crisp')).toBe('crisp');
  });

  it('falls back to soft for anything else', () => {
    for (const stored of ['soft', null, 'loud', '']) expect(paletteFrom(stored)).toBe('soft');
  });
});
