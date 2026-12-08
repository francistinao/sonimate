import type { Target } from './types.ts';

export const compositorKeys: ReadonlySet<string> = new Set([
  'opacity',
  'translate',
  'scale',
  'rotate',
  'filter',
  'clip-path',
]);

const neutral: Readonly<Record<string, string | number>> = {
  scale: 1,
  translate: '0px',
  rotate: '0deg',
  filter: 'none',
};

export const toCssName = (key: string): string =>
  key.startsWith('--') ? key : key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

export function readStyle(element: HTMLElement | SVGElement, key: string): string | number {
  const name = toCssName(key);
  const inline = element.style.getPropertyValue(name);
  if (inline !== '') return inline;
  const computed = getComputedStyle(element).getPropertyValue(name).trim();
  if (computed === '' || computed === 'none') return neutral[name] ?? computed;
  return computed;
}

export function writeStyle(
  element: HTMLElement | SVGElement,
  key: string,
  value: string | number,
): void {
  element.style.setProperty(toCssName(key), String(value));
}

export function domStyleTarget(element: HTMLElement): Target {
  return {
    element,
    read: (key) => readStyle(element, key),
    write(values) {
      for (const [key, value] of Object.entries(values)) writeStyle(element, key, value);
    },
    supportsWaapi: (keys) => keys.every((key) => compositorKeys.has(toCssName(key))),
  };
}
