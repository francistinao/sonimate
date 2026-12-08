import { defaultFrameLoop } from '../frameloop/frame-loop.ts';
import { resolveTarget } from '../targets/registry.ts';
import type { Keyframe } from '../targets/types.ts';
import { mix } from '../utils/math.ts';
import { formatValue, mergeUnits, type ParsedValue, parseValue } from '../utils/parse-value.ts';
import {
  rangeProgress,
  type ScrollBox,
  type ScrollRange,
  type ScrollView,
} from './scroll-progress.ts';

export interface ScrollOptions {
  source?: Element | Window;
  axis?: 'x' | 'y';
  range?: ScrollRange;
}

interface Track {
  key: string;
  frames: readonly ParsedValue[];
  template: ParsedValue;
}

function sample(track: Track, at: number): string {
  const last = track.frames.length - 1;
  const position = at * last;
  const index = Math.min(Math.floor(position), Math.max(0, last - 1));
  const from = track.frames[index];
  const to = track.frames[Math.min(index + 1, last)];
  if (!from || !to) return '';
  const local = position - index;
  return formatValue(
    track.template,
    from.numbers.map((number, slot) => mix(number, to.numbers[slot] ?? number, local)),
  );
}

export function scroll(
  element: HTMLElement | SVGElement,
  keyframes: Readonly<Record<string, readonly Keyframe[]>>,
  options: ScrollOptions = {},
): { dispose(): void } {
  const loop = defaultFrameLoop();
  const source = options.source ?? window;
  const horizontal = options.axis === 'x';
  const range = options.range ?? 'enter-exit';
  const target = resolveTarget(element);
  const tracks: Track[] = Object.entries(keyframes).map(([key, values]) => {
    const frames = values.map(parseValue);
    return { key, frames, template: mergeUnits(frames) };
  });

  const measure = (): number => {
    const rect = element.getBoundingClientRect();
    const start = horizontal ? rect.left : rect.top;
    const box: ScrollBox = { top: start, height: horizontal ? rect.width : rect.height };
    if (source instanceof Element) {
      const frame = source.getBoundingClientRect();
      box.top =
        start - (horizontal ? frame.left + source.clientLeft : frame.top + source.clientTop);
      const view: ScrollView = horizontal
        ? {
            scrollTop: source.scrollLeft,
            height: source.clientWidth,
            scrollHeight: source.scrollWidth,
          }
        : {
            scrollTop: source.scrollTop,
            height: source.clientHeight,
            scrollHeight: source.scrollHeight,
          };
      return rangeProgress(range, box, view);
    }
    const page = document.documentElement;
    const view: ScrollView = horizontal
      ? { scrollTop: source.scrollX, height: source.innerWidth, scrollHeight: page.scrollWidth }
      : { scrollTop: source.scrollY, height: source.innerHeight, scrollHeight: page.scrollHeight };
    return rangeProgress(range, box, view);
  };

  let at = 0;
  let cancels: (() => void)[] = [];
  const frame = () => {
    if (cancels.length > 0) return;
    cancels = [
      loop.schedule('read', () => {
        at = measure();
      }),
      loop.schedule('render', () => {
        cancels = [];
        target.write(Object.fromEntries(tracks.map((track) => [track.key, sample(track, at)])));
      }),
    ];
  };

  const listening = new AbortController();
  const scroller = source instanceof Element ? source : document;
  scroller.addEventListener('scroll', frame, {
    capture: true,
    passive: true,
    signal: listening.signal,
  });
  window.addEventListener('resize', frame, { signal: listening.signal });
  frame();
  return {
    dispose() {
      listening.abort();
      for (const cancel of cancels) cancel();
      cancels = [];
    },
  };
}
