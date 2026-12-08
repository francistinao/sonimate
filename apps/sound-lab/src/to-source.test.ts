import { materials, soft } from '@sonimate/audio';
import { describe, expect, it } from 'vitest';
import { materialsToSource, paletteToSource } from './to-source.ts';

const literalOf = (source: string): unknown =>
  JSON.parse(source.slice(source.indexOf('= ') + 2).replace(/;\s*$/, ''));

describe('copy as code', () => {
  it('writes the materials table as TypeScript', () => {
    const source = materialsToSource(materials);
    expect(source).toContain('export const materials');
    expect(literalOf(source)).toEqual(materials);
    expect(source).not.toMatch(/\/\/|\/\*/);
  });

  it('writes a palette as TypeScript named after it', () => {
    const source = paletteToSource(soft);
    expect(source).toContain('export const soft');
    expect(literalOf(source)).toEqual(soft);
  });

  it('prints sweep events with kind, Hz, q, duration and peakAt', () => {
    const source = paletteToSource(soft);
    for (const key of [
      '"kind": "sweep"',
      '"fromHz"',
      '"toHz"',
      '"q"',
      '"durationSeconds"',
      '"peakAt"',
    ]) {
      expect(source).toContain(key);
    }
  });
});
