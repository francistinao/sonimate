import { type CueName, configureAudio, play } from '@sonimate/audio';
import { animate, prefersReducedMotion } from '@sonimate/core';

export interface ViewTransitionOptions {
  sound?: CueName | false;
  motion?: boolean;
  element?: Element;
}

export async function viewTransition(
  update: () => void | Promise<void>,
  options: ViewTransitionOptions = {},
): Promise<void> {
  if (options.sound !== false) {
    configureAudio();
    void play(options.sound ?? 'open', options.element ? { element: options.element } : {});
  }
  if (options.motion === false) {
    await update();
    return;
  }
  if (typeof document.startViewTransition === 'function' && !prefersReducedMotion()) {
    const transition = document.startViewTransition(async () => {
      await update();
    });
    transition.ready.catch(() => {});
    transition.updateCallbackDone.catch(() => {});
    await transition.finished;
    return;
  }
  await update();
  const root = document.documentElement;
  await animate(root, { opacity: [0.6, 1] }, { transition: { type: 'tween', duration: 0.15 } })
    .finished;
  root.style.removeProperty('opacity');
}
