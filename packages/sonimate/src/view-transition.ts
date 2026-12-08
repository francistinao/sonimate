import { type CueName, configureAudio, cueCategory, play, type Travel } from '@sonimate/audio';
import { animate, prefersReducedMotion } from '@sonimate/core';

export type PageStyle = 'crossfade' | 'push' | 'pop' | 'zoom' | 'cover' | 'reveal';

export interface ViewTransitionOptions {
  sound?: CueName | false;
  motion?: boolean;
  element?: Element;
  style?: PageStyle;
  from?: Element;
}

type Frames = Keyframe[];

const newRoot = '::view-transition-new(root)';
const oldRoot = '::view-transition-old(root)';
const durationMs = 350;
const easeOutCubic = 'cubic-bezier(0.33, 1, 0.68, 1)';
const easeInOutCubic = 'cubic-bezier(0.65, 0, 0.35, 1)';

const styleSounds: Readonly<Record<PageStyle, { cue: CueName; travel?: Travel }>> = {
  crossfade: { cue: 'open' },
  push: { cue: 'swoosh', travel: 'left' },
  pop: { cue: 'swoosh', travel: 'right' },
  zoom: { cue: 'whoosh' },
  cover: { cue: 'swoosh', travel: 'up' },
  reveal: { cue: 'swish' },
};

const solid = { opacity: 1, mixBlendMode: 'normal' } as const;
const still: Frames = [solid, solid];

const slide = (from: string, to: string, above = false): Frames =>
  [from, to].map((translate) => ({ translate, ...solid, ...(above ? { zIndex: 1 } : {}) }));

function insetOf(element: Element | undefined): string {
  if (!element) return 'inset(50% 50% 50% 50%)';
  const rect = element.getBoundingClientRect();
  const right = document.documentElement.clientWidth - rect.right;
  const bottom = document.documentElement.clientHeight - rect.bottom;
  return `inset(${rect.top}px ${right}px ${bottom}px ${rect.left}px round 12px)`;
}

function framesFor(style: PageStyle, inset: string): { old?: Frames; fresh?: Frames } {
  switch (style) {
    case 'push':
      return { old: slide('0 0', '-30% 0'), fresh: slide('100% 0', '0 0') };
    case 'pop':
      return { old: slide('0 0', '100% 0', true), fresh: slide('-30% 0', '0 0') };
    case 'cover':
      return { old: still, fresh: slide('0 100%', '0 0') };
    case 'reveal':
      return { old: slide('0 0', '0 100%', true), fresh: still };
    case 'zoom':
      return {
        old: still,
        fresh: [
          { clipPath: inset, ...solid },
          { clipPath: 'inset(0px 0px 0px 0px round 0px)', ...solid },
        ],
      };
    case 'crossfade':
      return {};
  }
}

function animatePages(style: PageStyle, inset: string): Animation[] {
  const root = document.documentElement;
  const { old, fresh } = framesFor(style, inset);
  const easing = style === 'zoom' ? easeInOutCubic : easeOutCubic;
  const timing = { duration: durationMs, easing, fill: 'both' } as const;
  return [
    ...(old ? [root.animate(old, { ...timing, pseudoElement: oldRoot })] : []),
    ...(fresh ? [root.animate(fresh, { ...timing, pseudoElement: newRoot })] : []),
  ];
}

function playStyleSound(style: PageStyle, options: ViewTransitionOptions): void {
  if (options.sound === false) return;
  const { cue: styleCue, travel } = styleSounds[style];
  const cue = options.sound ?? styleCue;
  if (prefersReducedMotion() && cueCategory(cue) === 'motion') return;
  configureAudio();
  void play(cue, {
    ...(options.element ? { element: options.element } : {}),
    ...(travel ? { travel } : {}),
  });
}

export async function viewTransition(
  update: () => void | Promise<void>,
  options: ViewTransitionOptions = {},
): Promise<void> {
  const style = options.style ?? 'crossfade';
  playStyleSound(style, options);
  if (options.motion === false) {
    await update();
    return;
  }
  if (typeof document.startViewTransition === 'function' && !prefersReducedMotion()) {
    const inset = style === 'zoom' ? insetOf(options.from ?? options.element) : '';
    const transition = document.startViewTransition(async () => {
      await update();
    });
    let pages: Animation[] = [];
    transition.ready.then(
      () => {
        pages = animatePages(style, inset);
      },
      () => {},
    );
    transition.updateCallbackDone.catch(() => {});
    try {
      await transition.finished;
    } finally {
      for (const page of pages) page.cancel();
    }
    return;
  }
  await update();
  const root = document.documentElement;
  await animate(root, { opacity: [0.6, 1] }, { transition: { type: 'tween', duration: 0.15 } })
    .finished;
  root.style.removeProperty('opacity');
}
