import type { EffectTrigger } from '../intents/effect.ts';
import type { IntentOptions } from '../intents/types.ts';

const presets = ['smooth', 'snappy', 'bouncy'] as const;
const triggers: readonly EffectTrigger[] = ['click', 'hover', 'in-view', 'mount', 'manual'];

export interface AutoIntentOptions extends IntentOptions {
  effectName?: string;
  trigger?: EffectTrigger;
}

export function readOptions(
  dataset: Readonly<Record<string, string | undefined>>,
): AutoIntentOptions {
  const transition = presets.find((preset) => preset === dataset.sonimateTransition);
  const trigger = triggers.find((option) => option === dataset.sonimateTrigger);
  const effectName = dataset.sonimateEffect;
  return {
    ...(dataset.sonimateSound === 'false' ? { sound: false } : {}),
    ...(dataset.sonimateMotion === 'false' ? { motion: false } : {}),
    ...(transition ? { transition } : {}),
    ...(effectName ? { effectName } : {}),
    ...(trigger ? { trigger } : {}),
  };
}
