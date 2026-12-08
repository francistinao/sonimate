import { type Material, type MaterialName, materials, type Palette, soft } from '@sonimate/audio';

export interface LabState {
  materials: Readonly<Record<MaterialName, Material>>;
  palette: Palette;
}

const storageKey = 'sonimate.sound-lab.saved';

export const defaultState: LabState = { materials, palette: soft };

const isLabState = (value: unknown): value is LabState =>
  typeof value === 'object' &&
  value !== null &&
  'materials' in value &&
  'palette' in value &&
  typeof value.materials === 'object' &&
  typeof value.palette === 'object';

export function loadSaved(): LabState {
  const raw = localStorage.getItem(storageKey);
  if (raw === null) return defaultState;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isLabState(parsed) ? parsed : defaultState;
  } catch {
    return defaultState;
  }
}

export function save(state: LabState): void {
  localStorage.setItem(storageKey, JSON.stringify(state));
}
