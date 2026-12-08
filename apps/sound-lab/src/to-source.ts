import type { Material, MaterialName, Palette } from '@sonimate/audio';

const literal = (value: unknown) => JSON.stringify(value, null, 2);

export function materialsToSource(materials: Readonly<Record<MaterialName, Material>>): string {
  return `export const materials: Readonly<Record<MaterialName, Material>> = ${literal(materials)};\n`;
}

export function paletteToSource(palette: Palette): string {
  return `export const ${palette.name}: Palette = ${literal(palette)};\n`;
}
