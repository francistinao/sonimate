import type { Keyframe, Transition } from 'sonimate';
import { enterElement, exitElement } from 'sonimate/presence';

type Values = Readonly<Record<string, Keyframe>>;

export interface PresenceHooks {
  onEnter(element: Element, done: () => void): void;
  onLeave(element: Element, done: () => void): void;
}

const isStyled = (element: Element): element is HTMLElement | SVGElement =>
  element instanceof HTMLElement || element instanceof SVGElement;

export function presenceHooks(options: {
  enter?: Values;
  exit: Values;
  transition?: Transition;
}): PresenceHooks {
  const animation = options.transition ? { transition: options.transition } : {};
  return {
    onEnter(element, done) {
      if (!options.enter || !isStyled(element)) {
        done();
        return;
      }
      void enterElement(element, options.enter, animation).then(done);
    },
    onLeave(element, done) {
      void exitElement(element, options.exit, animation).then(() => {
        done();
        if (!isStyled(element)) return;
        for (const key of Object.keys(options.exit)) element.style.removeProperty(key);
      });
    },
  };
}
