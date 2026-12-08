import { useSyncExternalStore } from 'react';
import { configureAudio, crisp, soft } from 'sonimate';

export type PaletteName = 'soft' | 'crisp';

export const paletteNames: readonly PaletteName[] = ['soft', 'crisp'];

const storageKey = 'sonimate-palette';
const palettes = { soft, crisp } as const;
const listeners = new Set<() => void>();
let current: PaletteName = 'soft';

export const paletteFrom = (stored: string | null): PaletteName =>
  stored === 'crisp' ? 'crisp' : 'soft';

export function storedPalette(): PaletteName {
  try {
    current = paletteFrom(localStorage.getItem(storageKey));
  } catch {
    current = 'soft';
  }
  for (const listener of listeners) listener();
  return current;
}

export const paletteOf = (name: PaletteName) => palettes[name];

export function setPalette(name: PaletteName): void {
  current = name;
  configureAudio({ palette: palettes[name] });
  try {
    localStorage.setItem(storageKey, name);
  } finally {
    for (const listener of listeners) listener();
  }
}

export function usePalette(): PaletteName {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => 'soft',
  );
}
