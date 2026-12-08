import { dragDemo } from './drag.tsx';
import { easingsDemo } from './easings.tsx';
import { effectsDemo } from './effects.tsx';
import { enterDemo } from './enter.tsx';
import { feedbackDemo } from './feedback.tsx';
import { notifyDemo } from './notify.tsx';
import { openDemo } from './open.tsx';
import { pressDemo } from './press.tsx';
import { pullDemo } from './pull.tsx';
import { soundsDemo } from './sounds.tsx';
import { swipeDemo } from './swipe.tsx';
import { toggleDemo } from './toggle.tsx';
import { transitionDemo } from './transition.tsx';
import type { Demo } from './types.ts';

export const demos: readonly Demo[] = [
  pressDemo,
  toggleDemo,
  swipeDemo,
  effectsDemo,
  soundsDemo,
  openDemo,
  dragDemo,
  notifyDemo,
  feedbackDemo,
  pullDemo,
  enterDemo,
  transitionDemo,
  easingsDemo,
];

export function demoById(id: string): Demo | undefined {
  return demos.find((demo) => demo.id === id);
}
