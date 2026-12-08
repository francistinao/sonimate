import { compositorKeys, readStyle, toCssName, writeStyle } from './dom-style.ts';
import type { Target } from './types.ts';

const isStyleKey = (key: string) => key.startsWith('--') || compositorKeys.has(toCssName(key));

export function svgTarget(element: SVGElement): Target {
  return {
    element,
    read(key) {
      if (isStyleKey(key)) return readStyle(element, key);
      return element.getAttribute(key) ?? 0;
    },
    write(values) {
      for (const [key, value] of Object.entries(values)) {
        if (isStyleKey(key)) writeStyle(element, key, value);
        else element.setAttribute(key, String(value));
      }
    },
    supportsWaapi: () => false,
  };
}
