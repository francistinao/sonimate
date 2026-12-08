import { clamp, mix } from './math.ts';

type Rgba = [number, number, number, number];

const hexPattern = /^#([\da-f]{3}|[\da-f]{6})$/i;
const rgbPattern = /^rgba?\(([^)]+)\)$/i;

export function isColor(value: string): boolean {
  return hexPattern.test(value.trim()) || rgbPattern.test(value.trim());
}

function parseColor(value: string): Rgba {
  const text = value.trim();
  const hex = hexPattern.exec(text)?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
    const [r = 0, g = 0, b = 0] = [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16));
    return [r, g, b, 1];
  }
  const body = rgbPattern.exec(text)?.[1];
  if (!body) throw new TypeError(`Unsupported colour "${value}"`);
  const parts = body
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map(Number);
  const [r = 0, g = 0, b = 0, a = 1] = parts;
  return [r, g, b, a];
}

const toLinear = (channel: number) => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const fromLinear = (channel: number) => {
  const c = channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055;
  return clamp(Math.round(c * 255), 0, 255);
};

function toOklab([r, g, b]: Rgba): [number, number, number] {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function fromOklab([L, a, b]: [number, number, number]): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

export function mixColor(from: string, to: string, progress: number): string {
  const start = parseColor(from);
  const end = parseColor(to);
  const a = toOklab(start);
  const b = toOklab(end);
  const [r, g, bl] = fromOklab([
    mix(a[0], b[0], progress),
    mix(a[1], b[1], progress),
    mix(a[2], b[2], progress),
  ]);
  const alpha = Math.round(mix(start[3], end[3], progress) * 1000) / 1000;
  return `rgb(${r} ${g} ${bl} / ${alpha})`;
}
