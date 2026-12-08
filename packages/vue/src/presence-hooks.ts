import type { Keyframe, Transition } from 'sonimate';
import { type EnterEffect, type ExitEffect, isEffect, runEffect } from 'sonimate/effects';
import { enterElement, exitElement } from 'sonimate/presence';

type Values = Readonly<Record<string, Keyframe>>;

export interface PresenceHooks {
  onEnter(element: Element, done: () => void): void;
  onLeave(element: Element, done: () => void): void;
}

const isStyled = (element: Element): element is HTMLElement | SVGElement =>
  element instanceof HTMLElement || element instanceof SVGElement;

export function presenceHooks(options: {
  enter?: Values | EnterEffect;
  exit: Values | ExitEffect;
  transition?: Transition;
}): PresenceHooks {
  const animation = options.transition ? { transition: options.transition } : {};
  return {
    onEnter(element, done) {
      if (!options.enter || !isStyled(element)) {
        done();
        return;
      }
      const { enter } = options;
      if (isEffect(enter)) void runEffect(element, enter, animation).finished.then(done);
      else void enterElement(element, enter, animation).then(done);
    },
    onLeave(element, done) {
      const { exit } = options;
      const values = isEffect(exit) ? exit.values : exit;
      const leaving =
        isEffect(exit) && isStyled(element)
          ? runEffect(element, exit, animation).finished
          : exitElement(element, values, animation);
      void leaving.then(() => {
        done();
        if (!isStyled(element)) return;
        for (const key of Object.keys(values)) element.style.removeProperty(key);
      });
    },
  };
}
