export type Keyframe = number | string;

export interface Target {
  readonly element: Element | null;
  read(key: string): string | number;
  write(values: Readonly<Record<string, string | number>>): void;
  supportsWaapi(keys: readonly string[]): boolean;
}
