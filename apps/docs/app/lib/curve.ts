import { type Generator, type Peak, spring, springPresets, type Transition, tween } from 'sonimate';

export type CurveTransition = Exclude<Transition, { type: 'inertia' }>;
export type SoundMoment = 'start' | 'impact' | 'settle' | { at: number };

export interface Curve {
  points: readonly (readonly [number, number])[];
  durationSeconds: number;
  peaks: readonly Peak[];
}

function generatorOf(transition: CurveTransition): Generator {
  if (typeof transition === 'string')
    return spring({ from: 0, to: 1, ...springPresets[transition] });
  if (transition.type === 'tween') {
    return tween({
      keyframes: [0, 1],
      duration: transition.duration,
      ...(transition.ease ? { ease: transition.ease } : {}),
    });
  }
  const { type: _type, ...params } = transition;
  return spring({ from: 0, to: 1, ...params });
}

export function curveOf(transition: CurveTransition, steps = 120): Curve {
  const generator = generatorOf(transition);
  const durationSeconds = generator.durationSeconds;
  const points = Array.from({ length: steps + 1 }, (_, index) => {
    const time = (index / steps) * durationSeconds;
    return [time, generator.next(time).value] as const;
  });
  return { points, durationSeconds, peaks: generator.peaks };
}

export function momentTimes(moments: readonly SoundMoment[], curve: Curve): number[] {
  return moments.flatMap((moment) => {
    if (moment === 'start') return [0];
    if (moment === 'settle') return [curve.durationSeconds];
    if (moment === 'impact') return curve.peaks.map((peak) => peak.atSeconds);
    const reached = curve.points.find(([, value]) => value >= moment.at);
    return [reached ? reached[0] : curve.durationSeconds];
  });
}
