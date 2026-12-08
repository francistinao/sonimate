import type { Palette } from '../palette/types.ts';
import { type Material, type MaterialName, materials } from '../sources/materials.ts';

export function paletteMaterials(
  palette: Palette,
  base: Readonly<Record<MaterialName, Material>> = materials,
): Readonly<Record<MaterialName, Material>> {
  return palette.materials ? { ...base, ...palette.materials } : base;
}
