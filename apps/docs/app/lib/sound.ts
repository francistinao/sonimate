import { useSyncExternalStore } from 'react';
import { configureAudio } from 'sonimate';
import { paletteOf, storedPalette } from './palette.ts';

const storageKey = 'sonimate-muted';
const listeners = new Set<() => void>();
let muted = false;

export function startSound(): void {
  try {
    muted = localStorage.getItem(storageKey) === 'true';
  } catch {
    muted = false;
  }
  configureAudio({ muted, palette: paletteOf(storedPalette()) });
}

export function setMuted(next: boolean): void {
  muted = next;
  configureAudio({ muted });
  try {
    localStorage.setItem(storageKey, String(next));
  } finally {
    for (const listener of listeners) listener();
  }
}

export function useMuted(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => muted,
    () => false,
  );
}
