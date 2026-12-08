import { countDemo } from './count.tsx';
import { customEffectDemo } from './custom-effect.tsx';
import { dragDemo } from './drag.tsx';
import { easingsDemo } from './easings.tsx';
import { effectsDemo } from './effects.tsx';
import { enterDemo } from './enter.tsx';
import { feedbackDemo } from './feedback.tsx';
import { focusDemo } from './focus.tsx';
import { gesturesDemo } from './gestures.tsx';
import { hoverDemo } from './hover.tsx';
import { intentsAndMotionDemo } from './intents-and-motion.tsx';
import { loadingDemo } from './loading.tsx';
import { motionWithSoundDemo } from './motion-with-sound.tsx';
import { notifyDemo } from './notify.tsx';
import { openDemo } from './open.tsx';
import { pressDemo } from './press.tsx';
import { progressDemo } from './progress.tsx';
import { pullDemo } from './pull.tsx';
import { scrollDemo } from './scroll.tsx';
import { scrollLinkedDemo } from './scroll-linked.tsx';
import { sequencesDemo } from './sequences.tsx';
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
  hoverDemo,
  focusDemo,
  progressDemo,
  countDemo,
  loadingDemo,
  scrollDemo,
  transitionDemo,
  easingsDemo,
  motionWithSoundDemo,
  customEffectDemo,
  sequencesDemo,
  scrollLinkedDemo,
  gesturesDemo,
  intentsAndMotionDemo,
];

export function demoById(id: string): Demo | undefined {
  return demos.find((demo) => demo.id === id);
}
