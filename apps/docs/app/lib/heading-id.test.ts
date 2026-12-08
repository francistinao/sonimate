import { describe, expect, it } from 'vitest';
import { headingId } from './heading-id.ts';

describe('headingId', () => {
  it('turns a heading into a readable anchor', () => {
    expect(headingId('Plain HTML, Blade or Inertia')).toBe('plain-html-blade-or-inertia');
    expect(headingId('  Tools ')).toBe('tools');
    expect(headingId('Turn on sound')).toBe('turn-on-sound');
  });
});
