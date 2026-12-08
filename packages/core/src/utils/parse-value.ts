export interface ParsedValue {
  numbers: number[];
  template: readonly string[];
}

const numberPattern = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;

export function parseValue(value: string | number): ParsedValue {
  if (typeof value === 'number') return { numbers: [value], template: ['', ''] };
  const numbers = (value.match(numberPattern) ?? []).map(Number);
  return { numbers, template: value.split(numberPattern) };
}

export function formatValue(parsed: ParsedValue, numbers: readonly number[]): string {
  return parsed.template.reduce(
    (text, part, index) => text + part + (index < numbers.length ? String(numbers[index]) : ''),
    '',
  );
}

const isBareZero = (parsed: ParsedValue) =>
  parsed.numbers.length === 1 &&
  parsed.numbers[0] === 0 &&
  parsed.template.every((part) => part === '');

export function assertCompatible(property: string, a: ParsedValue, b: ParsedValue): void {
  if (isBareZero(a) || isBareZero(b)) {
    if (a.numbers.length === b.numbers.length) return;
  }
  const sameShape =
    a.numbers.length === b.numbers.length &&
    a.template.length === b.template.length &&
    a.template.every((part, index) => part === b.template[index]);
  if (!sameShape) {
    throw new TypeError(
      `Cannot animate "${property}" between values of different shapes or units: "${formatValue(a, a.numbers)}" and "${formatValue(b, b.numbers)}"`,
    );
  }
}
