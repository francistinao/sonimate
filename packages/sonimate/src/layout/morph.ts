import { type CueName, configureAudio, cueCategory, play } from '@sonimate/audio';
import {
  type AnimationControls,
  type AnimationOptions,
  prefersReducedMotion,
} from '@sonimate/core';
import { flip } from '@sonimate/core/layout';

type Styled = HTMLElement | SVGElement;

export interface MorphOptions extends Omit<AnimationOptions, 'sound'> {
  sound?: CueName | false;
  motion?: boolean;
}

export function morph(
  elements: Styled | Iterable<Styled>,
  mutate: () => Promise<void>,
  options?: MorphOptions,
): Promise<AnimationControls[]>;
export function morph(
  elements: Styled | Iterable<Styled>,
  mutate: () => void,
  options?: MorphOptions,
): AnimationControls[];
export function morph(
  elements: Styled | Iterable<Styled>,
  mutate: () => void | Promise<void>,
  options: MorphOptions = {},
): AnimationControls[] | Promise<AnimationControls[]> {
  const { sound = 'swish', motion = true, ...animation } = options;
  const list = 'style' in elements ? [elements] : [...elements];
  const [first] = list;
  if (sound !== false && !(prefersReducedMotion() && cueCategory(sound) === 'motion')) {
    configureAudio();
    void play(sound, first ? { element: first } : {});
  }
  if (!motion) {
    const changed = mutate();
    return changed instanceof Promise ? changed.then(() => []) : [];
  }
  return flip(list, mutate, animation);
}
