import { type AudioOptions, configureAudio } from '@sonimate/audio';
import { type EffectName, effects } from '../effects/effect-table.ts';
import {
  type AnyIntentControls,
  attachIntent,
  parseIntentNames,
} from '../intents/attach-intent.ts';
import { readOptions } from './read-options.ts';

export interface AutoOptions {
  root?: Element | Document;
  audio?: Omit<AudioOptions, 'context'> | false;
}

interface Binding {
  names: string;
  controls: AnyIntentControls;
  listening: AbortController;
}

const selector = '[data-sonimate]';

const isEffectName = (name: string | undefined): name is EffectName =>
  name !== undefined && Object.hasOwn(effects, name);

export function init(options: AutoOptions = {}): () => void {
  if (options.audio !== false) configureAudio(options.audio ?? {});
  const root = options.root ?? document;
  const bound = new Map<HTMLElement, Binding>();

  const unbind = (element: HTMLElement) => {
    const binding = bound.get(element);
    if (!binding) return;
    binding.controls.dispose();
    binding.listening.abort();
    bound.delete(element);
  };

  const bind = (element: HTMLElement) => {
    const names = parseIntentNames(element.dataset.sonimate);
    const joined = names.join(' ');
    if (bound.get(element)?.names === joined) return;
    unbind(element);
    if (names.length === 0) return;
    const { effectName, ...read } = readOptions(element.dataset);
    const controls = attachIntent(
      names,
      element,
      isEffectName(effectName) ? { ...read, effect: effects[effectName] } : read,
    );
    const listening = new AbortController();
    if (element.dataset.sonimateOn === 'click') {
      element.addEventListener('click', () => void (controls.play ?? controls.show)?.(), {
        signal: listening.signal,
      });
    }
    bound.set(element, { names: joined, controls, listening });
  };

  const scan = (node: Node) => {
    if (!(node instanceof HTMLElement)) return;
    if (node.matches(selector)) bind(node);
    for (const element of node.querySelectorAll<HTMLElement>(selector)) bind(element);
  };

  scan(root instanceof Document ? root.documentElement : root);
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes' && record.target instanceof HTMLElement) {
        bind(record.target);
      }
      record.addedNodes.forEach(scan);
    }
    for (const element of bound.keys()) if (!element.isConnected) unbind(element);
  });
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-sonimate'],
  });

  return () => {
    observer.disconnect();
    for (const element of [...bound.keys()]) unbind(element);
  };
}
