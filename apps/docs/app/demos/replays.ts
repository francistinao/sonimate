import { animate, type CueName, play } from 'sonimate';
import type { CurveTransition } from '../lib/curve.ts';

const pressIn = { type: 'spring', duration: 0.15, bounce: 0 } as const;
const openHoldMs = 600;
const tokens = new WeakMap<Element, symbol>();

function claim(element: Element): () => boolean {
  const token = Symbol();
  tokens.set(element, token);
  return () => tokens.get(element) === token;
}

function cue(element: Element, name: CueName, sound: boolean): void {
  if (sound) void play(name, { element });
}

function clearAtRest(element: HTMLElement, property: string, rest: string): void {
  if (element.style.getPropertyValue(property) === rest) element.style.removeProperty(property);
}

export async function pressReplay(
  element: HTMLElement,
  transition: CurveTransition,
  sound: boolean,
  scale: number,
): Promise<void> {
  const current = claim(element);
  cue(element, 'press', sound);
  await animate(element, { scale: [1, scale] }, { transition: pressIn }).finished;
  if (!current()) return;
  cue(element, 'release', sound);
  await animate(element, { scale: [scale, 1] }, { transition }).finished;
  if (current()) clearAtRest(element, 'scale', '1');
}

function travelOf(element: HTMLElement, thumb: HTMLElement): string {
  const gap =
    thumb.offsetParent === element
      ? thumb.offsetLeft
      : thumb.offsetLeft - element.offsetLeft - element.clientLeft;
  return `${element.clientWidth - thumb.offsetWidth - 2 * gap}px`;
}

export async function toggleReplay(
  element: HTMLElement,
  transition: CurveTransition,
  sound: boolean,
): Promise<void> {
  const thumb = element.querySelector<HTMLElement>('[data-part="thumb"]');
  const checked = element.getAttribute('aria-checked') === 'true';
  cue(element, checked ? 'toggleOn' : 'toggleOff', sound);
  if (!thumb) return;
  const current = claim(thumb);
  const travel = travelOf(element, thumb);
  const [from, to] = checked ? ['0px', travel] : [travel, '0px'];
  await animate(thumb, { translate: [from, to] }, { transition }).finished;
  if (current()) clearAtRest(thumb, 'translate', '0px');
}

export async function openReplay(
  element: HTMLElement,
  transition: CurveTransition,
  sound: boolean,
): Promise<void> {
  const current = claim(element);
  cue(element, 'open', sound);
  await animate(element, { scale: [0.96, 1], opacity: [0, 1] }, { transition }).finished;
  await new Promise((resolve) => setTimeout(resolve, openHoldMs));
  if (!current()) return;
  cue(element, 'close', sound);
  await animate(element, { scale: 0.96, opacity: 0 }, { transition: 'snappy' }).finished;
}
