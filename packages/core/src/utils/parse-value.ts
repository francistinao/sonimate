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

const unitPattern = /^[a-z%]*/i;

const splitUnit = (part: string): [string, string] => {
  const unit = unitPattern.exec(part)?.[0] ?? '';
  return [unit, part.slice(unit.length)];
};

const partsMatch = (a: ParsedValue, b: ParsedValue, index: number): boolean => {
  const partA = a.template[index] ?? '';
  const partB = b.template[index] ?? '';
  if (partA === partB) return true;
  if (index === 0) return false;
  const [unitA, restA] = splitUnit(partA);
  const [unitB, restB] = splitUnit(partB);
  if (restA !== restB) return false;
  return (
    (unitA === '' && a.numbers[index - 1] === 0) || (unitB === '' && b.numbers[index - 1] === 0)
  );
};

export const isCompatible = (a: ParsedValue, b: ParsedValue): boolean =>
  a.numbers.length === b.numbers.length &&
  a.template.length === b.template.length &&
  a.template.every((_, index) => partsMatch(a, b, index));

export function assertCompatible(property: string, a: ParsedValue, b: ParsedValue): void {
  if (!isCompatible(a, b)) {
    throw new TypeError(
      `Cannot animate "${property}" between values of different shapes or units: "${formatValue(a, a.numbers)}" and "${formatValue(b, b.numbers)}"`,
    );
  }
}

export function mergeUnits(values: readonly ParsedValue[]): ParsedValue {
  const [first, ...rest] = values;
  if (!first) return { numbers: [], template: [''] };
  const template = first.template.map((part, index) =>
    rest.reduce((best, value) => {
      const candidate = value.template[index] ?? '';
      return candidate.length > best.length ? candidate : best;
    }, part),
  );
  return { numbers: first.numbers, template };
}
