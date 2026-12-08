import { describe, expect, it } from 'vitest';
import { opensSearch } from './opens-search.ts';

const body = { tagName: 'BODY', isContentEditable: false };
const input = { tagName: 'INPUT', isContentEditable: false };
const key = (name: string, meta = false, ctrl = false) => ({
  key: name,
  metaKey: meta,
  ctrlKey: ctrl,
});

describe('opensSearch', () => {
  it('opens on Command or Control K anywhere', () => {
    expect(opensSearch(key('k', true), input)).toBe(true);
    expect(opensSearch(key('k', false, true), body)).toBe(true);
  });

  it('opens on slash only outside text fields', () => {
    expect(opensSearch(key('/'), body)).toBe(true);
    expect(opensSearch(key('/'), null)).toBe(true);
    expect(opensSearch(key('/'), input)).toBe(false);
    expect(opensSearch(key('/'), { tagName: 'DIV', isContentEditable: true })).toBe(false);
  });

  it('ignores K without a modifier', () => {
    expect(opensSearch(key('k'), body)).toBe(false);
  });
});
