import type { AnimationControls } from '@sonimate/core';
import { finishedOf, playCue, prepareAudio, runMotion } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

export interface ToggleOptions extends IntentOptions {
  thumb?: HTMLElement | string;
  travel?: string;
}

function findThumb(element: HTMLElement, thumb: ToggleOptions['thumb']): HTMLElement | null {
  if (thumb instanceof HTMLElement) return thumb;
  return element.querySelector<HTMLElement>(thumb ?? '[data-part="thumb"]');
}

function isChecked(element: HTMLElement): boolean {
  if (element instanceof HTMLInputElement) return element.checked;
  return element.getAttribute('aria-checked') === 'true';
}

export function toggle(element: HTMLElement, options: ToggleOptions = {}): IntentControls {
  const thumb = findThumb(element, options.thumb);
  const travel = () => {
    if (options.travel) return options.travel;
    if (!thumb) return '0px';
    const gap =
      thumb.offsetParent === element
        ? thumb.offsetLeft
        : thumb.offsetLeft - element.offsetLeft - element.clientLeft;
    return `${element.clientWidth - thumb.offsetWidth - 2 * gap}px`;
  };
  prepareAudio(options);
  let checked = isChecked(element);
  let moving: AnimationControls | null = null;
  const place = () => {
    if (thumb && checked && !moving) thumb.style.translate = travel();
  };
  place();
  const resize = new ResizeObserver(place);
  resize.observe(element);

  const update = () => {
    const next = isChecked(element);
    if (next === checked) return;
    checked = next;
    const cue = next ? 'toggleOn' : 'toggleOff';
    if (!thumb) {
      playCue(element, cue, options);
      return;
    }
    const motion = runMotion(thumb, { translate: next ? travel() : '0px' }, cue, options, 'snappy');
    moving = motion;
    void finishedOf(motion).then(() => {
      if (moving === motion) moving = null;
    });
  };

  const observer = new MutationObserver(update);
  observer.observe(element, { attributes: true, attributeFilter: ['aria-checked'] });
  const listening = new AbortController();
  element.addEventListener('change', update, { signal: listening.signal });
  return {
    dispose() {
      resize.disconnect();
      observer.disconnect();
      listening.abort();
    },
  };
}
