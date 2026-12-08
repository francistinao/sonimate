import type { Generator } from '../../generators/types.ts';
import { toLinearEasing } from '../linear-easing.ts';

export interface WaapiChannel {
  key: string;
  generators: readonly Generator[];
  format: (values: readonly number[]) => string | number;
}

export interface WaapiDriver {
  pause(): void;
  play(): void;
  setSpeed(speed: number): void;
  setTimeMs(ms: number): void;
  cancel(): void;
}

const sampleStepMs = 10;

const propertyName = (key: string) =>
  key.startsWith('--')
    ? key
    : key.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

function keyframesFor(channel: WaapiChannel): {
  frames: Keyframe[];
  durationMs: number;
  easing: string;
} {
  const name = propertyName(channel.key);
  const longest = channel.generators.reduce<Generator | undefined>(
    (best, generator) =>
      !best || generator.durationSeconds > best.durationSeconds ? generator : best,
    undefined,
  );
  const durationMs = Math.round((longest?.durationSeconds ?? 0) * 1000);
  const valuesAt = (seconds: number) =>
    channel.format(channel.generators.map((generator) => generator.next(seconds).value));
  if (durationMs === 0) {
    const final = String(valuesAt(longest?.durationSeconds ?? 0));
    return { frames: [{ [name]: final }, { [name]: final }], durationMs, easing: 'linear' };
  }
  const moving = channel.generators.filter((generator) => generator.durationSeconds > 0);
  const proportional = moving.length <= 1 || moving.every((g) => g.next(0).velocity === 0);
  if (longest && proportional) {
    const from = longest.next(0).value;
    const to = longest.next(longest.durationSeconds).value;
    const { easing } = toLinearEasing(longest, from, to);
    return {
      frames: [
        { [name]: String(valuesAt(0)) },
        { [name]: String(valuesAt(longest.durationSeconds)) },
      ],
      durationMs,
      easing,
    };
  }
  const frames: Keyframe[] = [];
  for (let ms = 0; ms < durationMs; ms += sampleStepMs) {
    frames.push({ [name]: String(valuesAt(ms / 1000)), offset: ms / durationMs });
  }
  frames.push({ [name]: String(valuesAt(durationMs / 1000)), offset: 1 });
  return { frames, durationMs, easing: 'linear' };
}

export function waapiDriver(
  element: Element,
  channels: readonly WaapiChannel[],
  delayMs: number,
): WaapiDriver {
  const animations = channels.map((channel) => {
    const { frames, durationMs, easing } = keyframesFor(channel);
    return element.animate(frames, { duration: durationMs, delay: delayMs, easing, fill: 'both' });
  });
  return {
    pause: () => {
      for (const animation of animations) animation.pause();
    },
    play: () => {
      for (const animation of animations) animation.play();
    },
    setSpeed: (speed) => {
      for (const animation of animations) animation.playbackRate = speed;
    },
    setTimeMs: (ms) => {
      for (const animation of animations) animation.currentTime = ms + delayMs;
    },
    cancel: () => {
      for (const animation of animations) animation.cancel();
    },
  };
}
