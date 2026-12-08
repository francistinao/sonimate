import { animate, releaseKeys } from '../animation/animate.ts';
import type { AnimationControls, AnimationOptions } from '../animation/types.ts';

type Styled = HTMLElement | SVGElement;

const centre = (rect: DOMRect) => ({
  x: rect.left + rect.width / 2,
  y: rect.top + rect.height / 2,
});

export function flip(
  elements: Styled | Iterable<Styled>,
  mutate: () => Promise<void>,
  options?: AnimationOptions,
): Promise<AnimationControls[]>;
export function flip(
  elements: Styled | Iterable<Styled>,
  mutate: () => void,
  options?: AnimationOptions,
): AnimationControls[];
export function flip(
  elements: Styled | Iterable<Styled>,
  mutate: () => void | Promise<void>,
  options: AnimationOptions = {},
): AnimationControls[] | Promise<AnimationControls[]> {
  const list = 'style' in elements ? [elements] : [...elements];
  const before = list.map((element) => element.getBoundingClientRect());
  const changed = mutate();
  return changed instanceof Promise
    ? changed.then(() => glide(list, before, options))
    : glide(list, before, options);
}

function glide(
  list: readonly Styled[],
  before: readonly DOMRect[],
  options: AnimationOptions,
): AnimationControls[] {
  for (const element of list) {
    releaseKeys(element, ['translate', 'scale']);
    element.style.removeProperty('translate');
    element.style.removeProperty('scale');
  }
  return list.flatMap((element, index) => {
    const first = before[index];
    const last = element.getBoundingClientRect();
    if (!first || last.width === 0 || last.height === 0) return [];
    const dx = centre(first).x - centre(last).x;
    const dy = centre(first).y - centre(last).y;
    const sx = first.width / last.width;
    const sy = first.height / last.height;
    if (
      Math.abs(dx) < 0.5 &&
      Math.abs(dy) < 0.5 &&
      Math.abs(sx - 1) < 0.001 &&
      Math.abs(sy - 1) < 0.001
    ) {
      return [];
    }
    const controls = animate(
      element,
      { translate: [`${dx}px ${dy}px`, '0px 0px'], scale: [`${sx} ${sy}`, '1 1'] },
      options,
    );
    void controls.finished.then(() => {
      if (/^0(px)?( 0(px)?)?$/.test(element.style.translate))
        element.style.removeProperty('translate');
      if (/^1( 1)?$/.test(element.style.scale)) element.style.removeProperty('scale');
    });
    return [controls];
  });
}
