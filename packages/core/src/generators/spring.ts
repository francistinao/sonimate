import type { Generator, GeneratorState, Peak } from './types.ts';

export interface SpringOptions {
  from: number;
  to: number;
  velocity?: number;
  duration?: number;
  bounce?: number;
  stiffness?: number;
  damping?: number;
  mass?: number;
  restDelta?: number;
  restSpeed?: number;
}

const stepSeconds = 0.001;
const maxSeconds = 60;

export function springPhysics(
  duration: number,
  bounce: number,
): { stiffness: number; damping: number; mass: number } {
  const stiffness = ((2 * Math.PI) / duration) ** 2;
  const ratio = bounce >= 0 ? 1 - bounce : 1 / (1 + bounce);
  return { stiffness, damping: 2 * ratio * Math.sqrt(stiffness), mass: 1 };
}

type Motion = (t: number) => [displacement: number, velocity: number];

function solve(
  displacement: number,
  velocity: number,
  stiffness: number,
  damping: number,
  mass: number,
): { motion: Motion; period: number } {
  const natural = Math.sqrt(stiffness / mass);
  const ratio = damping / (2 * Math.sqrt(stiffness * mass));
  if (Math.abs(ratio - 1) < 1e-9) {
    const b = velocity + natural * displacement;
    return {
      period: 0,
      motion: (t) => {
        const decay = Math.exp(-natural * t);
        return [decay * (displacement + b * t), decay * (velocity - natural * b * t)];
      },
    };
  }
  if (ratio < 1) {
    const damped = natural * Math.sqrt(1 - ratio * ratio);
    const a = ratio * natural;
    const b = (velocity + a * displacement) / damped;
    return {
      period: (2 * Math.PI) / damped,
      motion: (t) => {
        const decay = Math.exp(-a * t);
        const cos = Math.cos(damped * t);
        const sin = Math.sin(damped * t);
        return [
          decay * (displacement * cos + b * sin),
          decay * (velocity * cos - (a * b + damped * displacement) * sin),
        ];
      },
    };
  }
  const root = Math.sqrt(ratio * ratio - 1);
  const fast = -natural * (ratio + root);
  const slow = -natural * (ratio - root);
  const c2 = (velocity - slow * displacement) / (fast - slow);
  const c1 = displacement - c2;
  return {
    period: 0,
    motion: (t) => {
      const e1 = Math.exp(slow * t);
      const e2 = Math.exp(fast * t);
      return [c1 * e1 + c2 * e2, slow * c1 * e1 + fast * c2 * e2];
    },
  };
}

export function spring(options: SpringOptions): Generator {
  const { from, to } = options;
  const velocity = options.velocity ?? 0;
  const usePhysics =
    options.duration === undefined &&
    options.bounce === undefined &&
    options.stiffness !== undefined &&
    options.damping !== undefined;
  const { stiffness, damping, mass } = usePhysics
    ? { stiffness: options.stiffness ?? 0, damping: options.damping ?? 0, mass: options.mass ?? 1 }
    : springPhysics(options.duration ?? 0.5, options.bounce ?? 0);
  const range = Math.abs(to - from);
  const restDelta = options.restDelta ?? Math.max(0.001, 0.001 * range);
  const restSpeed = options.restSpeed ?? Math.max(0.01, 0.01 * range);
  const { motion, period } = solve(from - to, velocity, stiffness, damping, mass);

  const peaks: Peak[] = [];
  const quietWindow = Math.max(0.1, period);
  let lastUnsettled = -1;
  let crossed = false;
  let previousDisplacement = from - to;
  let previousVelocity = velocity;
  let fastest = Math.abs(velocity);
  for (let t = stepSeconds; t <= maxSeconds; t += stepSeconds) {
    const [x, v] = motion(t);
    if (Math.abs(x) >= restDelta || Math.abs(v) >= restSpeed) lastUnsettled = t;
    if (Math.sign(x) !== Math.sign(previousDisplacement) && previousDisplacement !== 0) {
      crossed = true;
    }
    fastest = Math.max(fastest, Math.abs(v));
    if (crossed && previousVelocity !== 0 && Math.sign(v) !== Math.sign(previousVelocity)) {
      const share = previousVelocity / (previousVelocity - v);
      peaks.push({ atSeconds: t - stepSeconds + share * stepSeconds, speed: fastest });
      fastest = 0;
    }
    previousDisplacement = x;
    previousVelocity = v;
    if (t - lastUnsettled > quietWindow) break;
  }
  const durationSeconds = lastUnsettled < 0 ? 0 : lastUnsettled + stepSeconds;
  const settledPeaks = peaks.filter((peak) => peak.atSeconds < durationSeconds);

  return {
    durationSeconds,
    peaks: settledPeaks,
    next(atSeconds: number): GeneratorState {
      if (atSeconds >= durationSeconds) return { value: to, velocity: 0, done: true };
      const [x, v] = motion(atSeconds);
      return { value: to + x, velocity: v, done: false };
    },
  };
}
