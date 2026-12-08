import type { FrameLoop } from '../frameloop/frame-loop.ts';
import type { Easing } from '../generators/easings.ts';
import type { SpringParams } from '../generators/spring-presets.ts';

export type Transition =
  | 'smooth'
  | 'snappy'
  | 'bouncy'
  | ({ type: 'spring' } & Partial<
      SpringParams & { stiffness: number; damping: number; mass: number }
    >)
  | {
      type: 'tween';
      duration: number;
      ease?: Easing | readonly Easing[];
      times?: readonly number[];
    }
  | {
      type: 'inertia';
      velocity?: number;
      min?: number;
      max?: number;
      snapTo?: readonly number[];
    };

export interface AnimationOptions {
  transition?: Transition;
  delay?: number;
  loop?: FrameLoop;
  reducedMotion?: 'user' | 'always' | 'never';
  onUpdate?: (values: Readonly<Record<string, string | number>>) => void;
}

export interface AnimationControls {
  readonly id: number;
  readonly finished: Promise<void>;
  play(): void;
  pause(): void;
  stop(): void;
  cancel(): void;
  timeMs: number;
  speed: number;
}
