import type { Target } from './types.ts';

export function objectTarget(object: object): Target {
  return {
    element: null,
    read(key) {
      const value: unknown = Reflect.get(object, key);
      return typeof value === 'number' || typeof value === 'string' ? value : 0;
    },
    write(values) {
      Object.assign(object, values);
    },
    supportsWaapi: () => false,
  };
}
