export class Code {
  constructor(readonly source: string) {}
}

export type Printable =
  | Code
  | string
  | number
  | boolean
  | readonly Printable[]
  | { readonly [key: string]: Printable | undefined };

const isList = (value: Printable): value is readonly Printable[] => Array.isArray(value);

export function literal(value: Printable): string {
  if (value instanceof Code) return value.source;
  if (typeof value === 'string') return `'${value}'`;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (isList(value)) return `[${value.map(literal).join(', ')}]`;
  const entries = Object.entries(value).flatMap(([key, entry]) =>
    entry === undefined ? [] : [`${key}: ${literal(entry)}`],
  );
  return entries.length ? `{ ${entries.join(', ')} }` : '{}';
}

export function trailingOptions(options: Readonly<Record<string, Printable | undefined>>): string {
  const printed = literal(options);
  return printed === '{}' ? '' : `, ${printed}`;
}
