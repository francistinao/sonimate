import { useSyncExternalStore } from 'react';

export const frameworks = ['react', 'vue', 'svelte', 'solid', 'html', 'js'] as const;
export type Framework = (typeof frameworks)[number];

export const frameworkLabels: Record<Framework, string> = {
  react: 'React',
  vue: 'Vue',
  svelte: 'Svelte',
  solid: 'Solid',
  html: 'HTML',
  js: 'JS',
};

const listeners = new Set<() => void>();
let current: Framework = 'react';

export function setFramework(next: Framework): void {
  current = next;
  for (const listener of listeners) listener();
}

export function useFramework(): Framework {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => 'react',
  );
}
