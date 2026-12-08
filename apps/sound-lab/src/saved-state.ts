import { type Material, type MaterialName, materials, type Palette, soft } from '@sonimate/audio';

export interface LabState {
  materials: Readonly<Record<MaterialName, Material>>;
  palette: Palette;
}

const storageKey = 'sonimate.sound-lab.saved';

const keyFor = (palette: Palette) =>
  palette.name === soft.name ? storageKey : `${storageKey}.${palette.name}`;

const isLabState = (value: unknown): value is LabState =>
  typeof value === 'object' &&
  value !== null &&
  'materials' in value &&
  'palette' in value &&
  typeof value.materials === 'object' &&
  typeof value.palette === 'object';

export const labPalette = (state: LabState): Palette => ({
  ...state.palette,
  materials: state.materials,
});

const tableOf = (palette: Palette) => ({ ...materials, ...palette.materials });

function withDefaults(saved: LabState, base: Palette): LabState {
  return {
    materials: { ...tableOf(base), ...saved.materials },
    palette: {
      ...base,
      ...saved.palette,
      cues: { ...base.cues, ...saved.palette.cues },
      follow: { ...base.follow, ...saved.palette.follow },
    },
  };
}

export function loadSaved(base: Palette = soft): LabState {
  const fallback = { materials: tableOf(base), palette: base };
  const raw = localStorage.getItem(keyFor(base));
  if (raw === null) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isLabState(parsed) ? withDefaults(parsed, base) : fallback;
  } catch {
    return fallback;
  }
}

export function save(state: LabState): void {
  localStorage.setItem(keyFor(state.palette), JSON.stringify(state));
}
