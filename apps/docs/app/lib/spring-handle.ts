import { springPresets } from 'sonimate';
import type { CurveTransition, SoundMoment } from './curve.ts';

export interface SpringValues {
  duration: number;
  bounce: number;
}

export type NudgeKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';

const durationRange = [0.15, 1.2] as const;
const bounceRange = [0, 0.6] as const;

const clamp = (value: number, [min, max]: readonly [number, number]) =>
  Math.min(max, Math.max(min, value));
const round = (value: number) => Math.round(value * 100) / 100;

const limited = ({ duration, bounce }: SpringValues): SpringValues => ({
  duration: round(clamp(duration, durationRange)),
  bounce: round(clamp(bounce, bounceRange)),
});

export function springOf(transition: CurveTransition): SpringValues | null {
  if (typeof transition === 'string') {
    const { duration, bounce } = springPresets[transition];
    return { duration, bounce };
  }
  if (transition.type !== 'spring') return null;
  return { duration: transition.duration ?? 0.5, bounce: transition.bounce ?? 0 };
}

export function handleToSpring(x: number, y: number, width: number, height: number): SpringValues {
  const [shortest, longest] = durationRange;
  return limited({
    duration: shortest + (x / width) * (longest - shortest),
    bounce: (1 - y / height) * bounceRange[1],
  });
}

export function springToHandle(
  { duration, bounce }: SpringValues,
  width: number,
  height: number,
): { x: number; y: number } {
  const [shortest, longest] = durationRange;
  return {
    x: ((duration - shortest) / (longest - shortest)) * width,
    y: (1 - bounce / bounceRange[1]) * height,
  };
}

export function nudge(values: SpringValues, key: NudgeKey, big: boolean): SpringValues {
  const durationStep = big ? 0.2 : 0.05;
  const bounceStep = big ? 0.15 : 0.05;
  const change: Record<NudgeKey, SpringValues> = {
    ArrowLeft: { duration: -durationStep, bounce: 0 },
    ArrowRight: { duration: durationStep, bounce: 0 },
    ArrowUp: { duration: 0, bounce: bounceStep },
    ArrowDown: { duration: 0, bounce: -bounceStep },
  };
  return limited({
    duration: values.duration + change[key].duration,
    bounce: values.bounce + change[key].bounce,
  });
}

const momentName = (moment: SoundMoment) =>
  typeof moment === 'string' ? moment : `at ${Math.round(moment.at * 100)} %`;

export function readout(
  { duration, bounce }: SpringValues,
  settles: number,
  moments: readonly SoundMoment[],
): string {
  const parts = [
    `${duration.toFixed(2)} s`,
    `bounce ${bounce.toFixed(2)}`,
    `settles ${settles.toFixed(2)} s`,
  ];
  if (moments.length > 0) parts.push(`sound at ${moments.map(momentName).join(', ')}`);
  return parts.join(' · ');
}
