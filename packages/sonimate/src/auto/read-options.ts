import type { Travel } from '@sonimate/audio';
import type { EffectTrigger } from '../intents/effect.ts';
import type { IntentOptions } from '../intents/types.ts';

const presets = ['smooth', 'snappy', 'bouncy'] as const;
const scrollPresets = ['parallax', 'fade', 'progress'] as const;
const triggers: readonly EffectTrigger[] = ['click', 'hover', 'in-view', 'mount', 'manual'];
const axes = ['x', 'y'] as const;
const travels: readonly Travel[] = ['left', 'right', 'up', 'down'];

export interface AutoIntentOptions extends IntentOptions {
  effectName?: string;
  trigger?: EffectTrigger;
  axis?: 'x' | 'y';
  directions?: readonly Travel[];
  reveal?: number;
  threshold?: number;
  scale?: number;
  lift?: number;
  tilt?: number;
  format?: Intl.NumberFormatOptions;
  duration?: number;
  stagger?: number;
  preset?: (typeof scrollPresets)[number];
  speed?: number;
}

function formatOf(value: string | undefined): Intl.NumberFormatOptions | undefined {
  if (value === 'integer') return { maximumFractionDigits: 0 };
  if (value === 'decimal') return { maximumFractionDigits: 2 };
  if (value === 'percent') return { style: 'percent' };
  const currency = value?.match(/^currency:([A-Za-z]{3})$/)?.[1];
  return currency ? { style: 'currency', currency: currency.toUpperCase() } : undefined;
}

const numberOf = (value: string | undefined) => {
  const parsed = value?.trim() ? Number(value) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : undefined;
};

export function readOptions(
  dataset: Readonly<Record<string, string | undefined>>,
): AutoIntentOptions {
  const transition = presets.find((preset) => preset === dataset.sonimateTransition);
  const trigger = triggers.find((option) => option === dataset.sonimateTrigger);
  const axis = axes.find((option) => option === dataset.sonimateAxis);
  const directions = dataset.sonimateDirections
    ?.split(/\s+/)
    .flatMap((word) => travels.filter((travel) => travel === word));
  const reveal = numberOf(dataset.sonimateReveal);
  const threshold = numberOf(dataset.sonimateThreshold);
  const scale = numberOf(dataset.sonimateScale);
  const lift = numberOf(dataset.sonimateLift);
  const tilt = numberOf(dataset.sonimateTilt);
  const format = formatOf(dataset.sonimateFormat);
  const duration = numberOf(dataset.sonimateDuration);
  const stagger = numberOf(dataset.sonimateStagger);
  const preset = scrollPresets.find((option) => option === dataset.sonimatePreset);
  const speed = numberOf(dataset.sonimateSpeed);
  const effectName = dataset.sonimateEffect;
  return {
    ...(dataset.sonimateSound === 'false' || dataset.sonimateSound === 'true'
      ? { sound: dataset.sonimateSound === 'true' }
      : {}),
    ...(dataset.sonimateMotion === 'false' ? { motion: false } : {}),
    ...(transition ? { transition } : {}),
    ...(effectName ? { effectName } : {}),
    ...(trigger ? { trigger } : {}),
    ...(axis ? { axis } : {}),
    ...(directions?.length ? { directions } : {}),
    ...(reveal === undefined ? {} : { reveal }),
    ...(threshold === undefined ? {} : { threshold }),
    ...(scale === undefined ? {} : { scale }),
    ...(lift === undefined ? {} : { lift }),
    ...(tilt === undefined ? {} : { tilt }),
    ...(format ? { format } : {}),
    ...(duration === undefined ? {} : { duration }),
    ...(stagger === undefined ? {} : { stagger }),
    ...(preset ? { preset } : {}),
    ...(speed === undefined ? {} : { speed }),
  };
}
