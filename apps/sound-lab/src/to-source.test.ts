import { crisp, materials, soft } from '@sonimate/audio';
import { describe, expect, it } from 'vitest';
import { labPalette } from './saved-state.ts';
import { labToSource, materialsToSource, paletteToSource } from './to-source.ts';

const literalOf = (source: string): unknown =>
  JSON.parse(source.slice(source.indexOf('= ') + 2).replace(/;\s*$/, ''));

const louderGlass = { ...materials.glass, level: 0.2 };
const crispEdit = {
  materials: { ...materials, ...crisp.materials, glass: louderGlass },
  palette: crisp,
};

describe('tuning a palette with its own materials', () => {
  it('sends the edited table as the palette materials, so edits are heard', () => {
    expect(labPalette(crispEdit).materials?.glass).toEqual(louderGlass);
  });

  it('copies only the changed materials, inside the palette', () => {
    const source = labToSource(crispEdit);
    expect(source).not.toContain('export const materials');
    const copied = literalOf(source) as typeof crisp;
    expect(copied.materials?.glass).toEqual(louderGlass);
    expect(copied.materials?.wood).toBeUndefined();
  });

  it('copies soft as the shared materials table and the palette', () => {
    const source = labToSource({ materials, palette: soft });
    expect(source).toContain('export const materials');
    expect(source).toContain('export const soft');
  });
});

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
