import { type Material, type MaterialName, materials, type Palette } from '@sonimate/audio';
import type { LabState } from './saved-state.ts';

const literal = (value: unknown) => JSON.stringify(value, null, 2);

export function materialsToSource(materials: Readonly<Record<MaterialName, Material>>): string {
  return `export const materials: Readonly<Record<MaterialName, Material>> = ${literal(materials)};\n`;
}

export function paletteToSource(palette: Palette): string {
  return `export const ${palette.name}: Palette = ${literal(palette)};\n`;
}

export function labToSource({ materials: edited, palette }: LabState): string {
  if (!palette.materials) return `${materialsToSource(edited)}\n${paletteToSource(palette)}`;
  const changed = Object.fromEntries(
    Object.entries(edited).filter(
      ([name, material]) => literal(material) !== literal(materials[name as MaterialName]),
    ),
  );
  return paletteToSource({ ...palette, materials: changed });
}
