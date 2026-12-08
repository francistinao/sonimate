export interface GeneratorState {
  value: number;
  velocity: number;
  done: boolean;
}

export interface Peak {
  atSeconds: number;
  speed: number;
}

export interface Generator {
  next(atSeconds: number): GeneratorState;
  readonly durationSeconds: number;
  readonly peaks: readonly Peak[];
}
