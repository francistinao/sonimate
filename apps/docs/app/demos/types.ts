import type { ComponentType } from 'react';
import type { CurveTransition, SoundMoment } from '../lib/curve.ts';

export type Value = string | number | boolean;
export type DemoState = Readonly<Record<string, Value>>;

interface BaseControl {
  key: string;
  label: string;
  hint?: string;
  quick?: boolean;
  enabledWhen?(state: DemoState): boolean;
}

export type Control =
  | (BaseControl & { kind: 'segmented'; options: readonly string[] })
  | (BaseControl & { kind: 'select'; options: readonly string[] })
  | (BaseControl & { kind: 'slider'; min: number; max: number; step: number; unit?: string })
  | (BaseControl & { kind: 'switch' });

export interface Snippets {
  react: string;
  vue: string;
  svelte: string;
  solid: string;
  html: string | null;
  js: string;
}

export interface Tuning {
  defaultTransition: 'smooth' | 'snappy' | 'bouncy';
  shapes?: string;
  moments(state: DemoState): readonly SoundMoment[];
  replay(
    element: HTMLElement,
    transition: CurveTransition,
    sound: boolean,
    state: DemoState,
  ): Promise<void>;
}

export interface Demo {
  id: string;
  title: string;
  tagline: string;
  initial: DemoState;
  controls: readonly Control[];
  Stage: ComponentType<{ state: DemoState }>;
  code(state: DemoState): Snippets;
  tuning?: Tuning;
}

export function text(state: DemoState, key: string): string {
  const value = state[key];
  return typeof value === 'string' ? value : '';
}

export function num(state: DemoState, key: string): number {
  const value = state[key];
  return typeof value === 'number' ? value : 0;
}

export function flag(state: DemoState, key: string): boolean {
  return state[key] === true;
}
