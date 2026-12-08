import { motionEvents } from '../events/motion-events.ts';
import { defaultFrameLoop } from '../frameloop/frame-loop.ts';
import type { Generator } from '../generators/types.ts';
import { isMotionValue, resolveTarget } from '../targets/registry.ts';
import type { Keyframe } from '../targets/types.ts';
import { isColor, mixColor } from '../utils/color.ts';
import {
  assertCompatible,
  formatValue,
  mergeUnits,
  type ParsedValue,
  parseValue,
} from '../utils/parse-value.ts';
import { prefersReducedMotion } from '../utils/reduced-motion.ts';
import { frameDriver } from './drivers/frame.ts';
import { selectDriver } from './drivers/select-driver.ts';
import { type WaapiDriver, waapiDriver } from './drivers/waapi.ts';
import { createGenerator } from './transition.ts';
import type { AnimationControls, AnimationOptions, Transition } from './types.ts';

interface Channel {
  key: string;
  generators: Generator[];
  format: (values: readonly number[]) => string | number;
  startValue: string | number;
  numeric: boolean;
}

interface Sample {
  values: number[];
  velocities: number[];
}

interface Running {
  sample(key: string): Sample | null;
  release(key: string): void;
}

const active = new WeakMap<object, Map<string, Running>>();
let nextId = 1;

export function releaseKeys(target: object, keys: Iterable<string>): void {
  const owned = active.get(target);
  for (const key of keys) owned?.get(key)?.release(key);
}

function padTo(parsed: ParsedValue, count: number, fill: number): ParsedValue {
  if (parsed.numbers.length >= count || parsed.numbers.length === 0) return parsed;
  const numbers = [...parsed.numbers];
  const template = [...parsed.template];
  const tail = template[template.length - 1] ?? '';
  while (numbers.length < count) {
    numbers.push(fill);
    template[template.length - 1] = `${tail} `;
    template.push(tail);
  }
  return { numbers, template };
}

function buildChannel(
  key: string,
  frames: readonly Keyframe[],
  current: Keyframe,
  carried: Sample | null,
  options: AnimationOptions,
): Channel {
  const transition = reducedTransition(key, options) ?? options.transition ?? 'smooth';
  const list = frames.length === 1 ? [current, ...frames] : [...frames];
  const last = list[list.length - 1] ?? current;

  if (typeof last === 'string' && isColor(last)) {
    const from = String(list[0] ?? last);
    const to = last;
    const progress = createGenerator(transition, [0, 1], 0);
    return {
      key,
      generators: [progress],
      numeric: false,
      startValue: from,
      format: ([p = 0]) => mixColor(isColor(from) ? from : to, to, p),
    };
  }

  const raw = list.map((frame) => parseValue(frame));
  const width = Math.max(...raw.map((value) => value.numbers.length));
  const parsed = raw.map((value) =>
    padTo(value, width, key === 'scale' ? (value.numbers.at(-1) ?? 1) : 0),
  );
  const target = parsed[parsed.length - 1] ?? parseValue(last);
  for (const shaped of parsed) assertCompatible(key, shaped, target);
  const template = mergeUnits([target, ...parsed]);
  for (const frame of parsed) assertCompatible(key, frame, template);
  const plain = template.template.every((part) => part === '');
  const frameNumbers = target.numbers.map((_, index) =>
    frames.length === 1 && carried
      ? [carried.values[index] ?? 0, ...parsed.slice(1).map((p) => p.numbers[index] ?? 0)]
      : parsed.map((p) => p.numbers[index] ?? 0),
  );
  const generators = frameNumbers.map((numbers, index) =>
    createGenerator(transition, numbers, carried?.velocities[index] ?? 0),
  );
  const format = (values: readonly number[]) =>
    plain && values.length === 1 ? (values[0] ?? 0) : formatValue(template, values);
  const firstNumbers = frameNumbers.map((numbers) => numbers[0] ?? 0);
  return { key, generators, numeric: true, startValue: format(firstNumbers), format };
}

function reducedTransition(key: string, options: AnimationOptions): Transition | null {
  const mode = options.reducedMotion ?? 'user';
  if (mode === 'never' || (mode === 'user' && !prefersReducedMotion())) return null;
  return { type: 'tween', duration: key === 'opacity' ? 0.15 : 0 };
}

export function animate(
  target: unknown,
  keyframes: Readonly<Record<string, Keyframe | readonly Keyframe[]>>,
  options: AnimationOptions = {},
): AnimationControls {
  const resolved = resolveTarget(target);
  const loop = options.loop ?? defaultFrameLoop();
  const id = nextId++;
  const identity = typeof target === 'object' && target !== null ? target : resolved;
  const owned = active.get(identity) ?? new Map<string, Running>();
  active.set(identity, owned);

  const channels = new Map<string, Channel>();
  for (const [key, value] of Object.entries(keyframes)) {
    const frames: readonly Keyframe[] = Array.isArray(value) ? value : [value];
    const previous = owned.get(key);
    const carried = previous?.sample(key) ?? null;
    const current = resolved.read(key);
    channels.set(key, buildChannel(key, frames, current, carried, options));
  }
  for (const key of channels.keys()) owned.get(key)?.release(key);

  const delayMs = (options.delay ?? 0) * 1000;
  let elapsedMs = -delayMs;
  let lastTickMs = loop.now();
  let speed = 1;
  let paused = false;
  let done = false;
  let resolveFinished: () => void = () => {};
  const finished = new Promise<void>((resolve) => {
    resolveFinished = resolve;
  });

  const elapsedAt = (nowMs: number) =>
    paused ? elapsedMs : elapsedMs + (nowMs - lastTickMs) * speed;
  const secondsAt = (nowMs: number) => Math.max(0, elapsedAt(nowMs)) / 1000;

  const valuesAt = (seconds: number) => {
    const output: Record<string, string | number> = {};
    for (const channel of channels.values()) {
      output[channel.key] = channel.format(
        channel.generators.map((generator) => generator.next(seconds).value),
      );
    }
    return output;
  };

  const longest = [...channels.values()]
    .flatMap((channel) => channel.generators)
    .reduce<Generator | null>(
      (best, generator) =>
        best === null || generator.durationSeconds > best.durationSeconds ? generator : best,
      null,
    );

  const useWaapi = selectDriver(resolved, [...channels.keys()], options) === 'waapi';
  let compositor: WaapiDriver | null = null;
  let pending: Record<string, string | number> | null = null;
  const finish = (reason: 'settle' | 'interrupt', commit = true) => {
    if (done) return;
    if (compositor) {
      if (commit && channels.size > 0) resolved.write(valuesAt(secondsAt(loop.now())));
      compositor.cancel();
    }
    done = true;
    driver.stop();
    for (const key of channels.keys()) {
      if (owned.get(key) === running) owned.delete(key);
    }
    motionEvents().emit(reason, { id, element: resolved.element, atMs: loop.now() });
    if (isMotionValue(target) && reason === 'settle') target.emit('settle');
    resolveFinished();
  };

  const running: Running = {
    sample(key) {
      const channel = channels.get(key);
      if (!channel?.numeric || done) return null;
      const seconds = secondsAt(loop.now());
      const states = channel.generators.map((generator) => generator.next(seconds));
      return {
        values: states.map((state) => state.value),
        velocities: states.map((state) => state.velocity),
      };
    },
    release(key) {
      if (compositor && !done) {
        resolved.write(valuesAt(secondsAt(loop.now())));
        compositor.cancelKey(key);
      }
      channels.delete(key);
      if (channels.size === 0) finish('interrupt', false);
    },
  };
  for (const key of channels.keys()) owned.set(key, running);

  const driver = frameDriver(
    loop,
    (nowMs) => {
      if (resolved.element && !resolved.element.isConnected) {
        finish('interrupt');
        return;
      }
      if (!paused) elapsedMs += (nowMs - lastTickMs) * speed;
      lastTickMs = nowMs;
      if (elapsedMs < 0) {
        pending = valuesAt(0);
        return;
      }
      const seconds = elapsedMs / 1000;
      pending = valuesAt(seconds);
      const settled = [...channels.values()].every((channel) =>
        channel.generators.every((generator) => generator.next(seconds).done),
      );
      if (settled) {
        resolved.write(pending);
        options.onUpdate?.(pending);
        pending = null;
        finish('settle', false);
      }
    },
    () => {
      if (!pending || compositor) return;
      resolved.write(pending);
      options.onUpdate?.(pending);
      pending = null;
    },
  );

  if (useWaapi && resolved.element) {
    compositor = waapiDriver(resolved.element, [...channels.values()], delayMs);
  }

  motionEvents().emit('start', {
    id,
    element: resolved.element,
    target,
    keys: [...channels.keys()],
    startTimeMs: lastTickMs + delayMs,
    durationSeconds: longest?.durationSeconds ?? 0,
    peaks: longest?.peaks ?? [],
    generators: new Map([...channels].map(([key, channel]) => [key, channel.generators])),
    options,
  });
  if (isMotionValue(target)) target.emit('start');

  const retime = () => {
    const nowMs = loop.now();
    motionEvents().emit('retime', {
      id,
      element: resolved.element,
      atMs: nowMs,
      timeMs: elapsedAt(nowMs),
      speed,
      paused,
    });
  };

  return {
    id,
    finished,
    play() {
      if (!paused || done) return;
      lastTickMs = loop.now();
      paused = false;
      compositor?.play();
      retime();
    },
    pause() {
      if (done) return;
      elapsedMs = elapsedAt(loop.now());
      lastTickMs = loop.now();
      paused = true;
      compositor?.pause();
      retime();
    },
    stop() {
      finish('interrupt');
    },
    cancel() {
      const start: Record<string, string | number> = {};
      for (const channel of channels.values()) start[channel.key] = channel.startValue;
      resolved.write(start);
      finish('interrupt', false);
    },
    get timeMs() {
      return Math.max(0, elapsedAt(loop.now()));
    },
    set timeMs(value: number) {
      if (done) return;
      elapsedMs = value;
      lastTickMs = loop.now();
      compositor?.setTimeMs(value);
      retime();
    },
    get speed() {
      return speed;
    },
    set speed(value: number) {
      if (done) return;
      elapsedMs = elapsedAt(loop.now());
      lastTickMs = loop.now();
      speed = value;
      compositor?.setSpeed(value);
      retime();
    },
  };
}
