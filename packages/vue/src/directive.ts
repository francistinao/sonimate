import {
  type AnyIntentControls,
  type AnyIntentOptions,
  attachIntent,
  type IntentName,
  type IntentNames,
  parseIntentNames,
} from 'sonimate/intents';
import type { ObjectDirective } from 'vue';

export type SonimateBinding =
  | IntentName
  | `${IntentName} ${string}`
  | ({ intent: IntentNames } & AnyIntentOptions);

interface Bound {
  key: string;
  controls: AnyIntentControls;
}

const bound = new WeakMap<HTMLElement, Bound>();

function bind(element: HTMLElement, value: SonimateBinding): void {
  const key = JSON.stringify(value);
  if (bound.get(element)?.key === key) return;
  bound.get(element)?.controls.dispose();
  const { intent, ...options } =
    typeof value === 'string' ? { intent: parseIntentNames(value) } : value;
  bound.set(element, { key, controls: attachIntent(intent, element, options) });
}

function unbind(element: HTMLElement): void {
  bound.get(element)?.controls.dispose();
  bound.delete(element);
}

export const vSonimate: ObjectDirective<HTMLElement, SonimateBinding> = {
  mounted: (element, { value }) => bind(element, value),
  updated: (element, { value }) => bind(element, value),
  beforeUnmount: (element) => unbind(element),
};
