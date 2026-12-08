import type { IntentOptions } from '../intents/types.ts';

const presets = ['smooth', 'snappy', 'bouncy'] as const;

export function readOptions(dataset: Readonly<Record<string, string | undefined>>): IntentOptions {
  const transition = presets.find((preset) => preset === dataset.sonimateTransition);
  return {
    ...(dataset.sonimateSound === 'false' ? { sound: false } : {}),
    ...(dataset.sonimateMotion === 'false' ? { motion: false } : {}),
    ...(transition ? { transition } : {}),
  };
}
