import { playCue, prepareAudio, runMotion } from './run-motion.ts';
import type { IntentControls, IntentOptions } from './types.ts';

const variable = '--sonimate-progress';

function ratioOf(element: HTMLElement): number {
  const native = element instanceof HTMLProgressElement;
  const now = Number(native ? element.value : element.getAttribute('aria-valuenow'));
  const max = Number(native ? element.max : element.getAttribute('aria-valuemax'));
  const ratio = now / (max > 0 ? max : 100);
  return Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;
}

export function progress(element: HTMLElement, options: IntentOptions = {}): IntentControls {
  prepareAudio(options);
  const fill = element.querySelector<HTMLElement>('[data-part="fill"]');
  const write = (ratio: number) => {
    element.style.setProperty(variable, String(ratio));
    if (fill) fill.style.scale = `${ratio} 1`;
  };
  let current = ratioOf(element);
  write(current);

  const update = () => {
    const next = ratioOf(element);
    if (next === current) return;
    const arrived = next === 1 && current < 1;
    current = next;
    if (arrived) playCue(element, 'complete', options);
    if (options.motion === false) {
      write(next);
      return;
    }
    runMotion(element, { [variable]: next }, null, options, 'smooth');
    if (fill) runMotion(fill, { scale: `${next} 1` }, null, options, 'smooth');
  };

  const observer = new MutationObserver(update);
  observer.observe(element, {
    attributes: true,
    attributeFilter: ['aria-valuenow', 'aria-valuemax', 'value', 'max'],
  });
  return { dispose: () => observer.disconnect() };
}
