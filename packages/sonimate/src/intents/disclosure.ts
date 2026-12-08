import type { CueName } from '@sonimate/audio';
import type { Transition } from '@sonimate/core';
import { watchAttribute } from './attribute-changes.ts';
import { finishedOf, runMotion } from './run-motion.ts';
import type { DisclosureControls, IntentOptions, Keyframes } from './types.ts';

export interface DisclosurePreset {
  enter: Keyframes;
  exit: Keyframes;
  enterCue: CueName;
  exitCue: CueName | null;
  enterTransition: Transition;
  exitTransition: Transition;
}

const isPopover = (element: HTMLElement) => element.hasAttribute('popover');

function isVisible(element: HTMLElement): boolean {
  if (element instanceof HTMLDialogElement) return element.open;
  if (isPopover(element)) return element.matches(':popover-open');
  return !element.hidden;
}

function reveal(element: HTMLElement): void {
  if (element instanceof HTMLDialogElement) element.showModal();
  else if (isPopover(element)) element.showPopover();
  else element.hidden = false;
}

function conceal(element: HTMLElement): void {
  if (element instanceof HTMLDialogElement) element.close();
  else if (isPopover(element)) element.hidePopover();
  else element.hidden = true;
}

function lastFrames(keyframes: Keyframes): Keyframes {
  return Object.fromEntries(
    Object.entries(keyframes).map(([key, value]) => [
      key,
      Array.isArray(value) ? value.at(-1) : value,
    ]),
  );
}

export function disclosure(
  element: HTMLElement,
  options: IntentOptions,
  preset: DisclosurePreset,
): DisclosureControls {
  const isDialog = element instanceof HTMLDialogElement;
  let visible = isVisible(element);
  let hiding = false;
  let generation = 0;
  let entering: Promise<void> = Promise.resolve();

  const enter = (keyframes: Keyframes) => {
    entering = finishedOf(
      runMotion(element, keyframes, preset.enterCue, options, preset.enterTransition),
    );
  };

  const apply = (next: boolean) => {
    if (next === visible) return;
    visible = next;
    if (next) enter(preset.enter);
    else if (!hiding && preset.exitCue) {
      runMotion(element, {}, preset.exitCue, { ...options, motion: false }, preset.exitTransition);
    }
  };

  const observer = watchAttribute(element, isDialog ? 'open' : 'hidden', (value) =>
    apply(isDialog ? value !== null : value === null),
  );
  const listening = new AbortController();
  element.addEventListener('toggle', () => apply(isVisible(element)), {
    signal: listening.signal,
  });
  const settle = () => {
    observer.takeRecords();
    apply(isVisible(element));
  };

  return {
    show() {
      generation += 1;
      if (hiding) {
        hiding = false;
        enter(lastFrames(preset.enter));
        return entering;
      }
      if (!isVisible(element)) reveal(element);
      settle();
      return entering;
    },
    async hide() {
      if (!isVisible(element) || hiding) return;
      const current = ++generation;
      hiding = true;
      await finishedOf(
        runMotion(element, preset.exit, preset.exitCue, options, preset.exitTransition),
      );
      if (current !== generation) return;
      conceal(element);
      settle();
      hiding = false;
    },
    dispose() {
      observer.disconnect();
      listening.abort();
    },
  };
}
