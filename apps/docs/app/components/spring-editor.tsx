import { type KeyboardEvent, type PointerEvent, useState } from 'react';
import { type CurveTransition, curveOf, momentTimes, type SoundMoment } from '../lib/curve.ts';
import {
  clampSpring,
  type NudgeKey,
  nudge,
  readout,
  type SpringValues,
  springOf,
} from '../lib/spring-handle.ts';

const plotSeconds = 1.6;
const padX = 4;
const spanX = 92;
const restLine = 82;
const valueSpan = 52;
const overshootPerBounce = 0.8;

const xOf = (seconds: number) => padX + (Math.min(seconds, plotSeconds) / plotSeconds) * spanX;
const yOf = (value: number) => restLine - value * valueSpan;

const handleOf = ({ duration, bounce }: SpringValues) => ({
  x: xOf(duration),
  y: yOf(1 + bounce * overshootPerBounce),
});

const springAt = (x: number, y: number): SpringValues =>
  clampSpring({
    duration: ((x - padX) / spanX) * plotSeconds,
    bounce: ((restLine - y) / valueSpan - 1) / overshootPerBounce,
  });

const isNudgeKey = (key: string): key is NudgeKey =>
  key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown';

export function SpringEditor({
  transition,
  moments,
  caption,
  onCommit,
}: {
  transition: CurveTransition;
  moments: readonly SoundMoment[];
  caption?: string;
  onCommit(values: SpringValues): void;
}) {
  const [dragging, setDragging] = useState<SpringValues | null>(null);
  const values = dragging ?? springOf(transition);
  const shown: CurveTransition = values ? { type: 'spring', ...values } : transition;
  const curve = curveOf(shown);
  const valueAt = (seconds: number) =>
    curve.points.find(([time]) => time >= seconds)?.[1] ?? curve.points.at(-1)?.[1] ?? 1;
  const path = curve.points
    .map(([time, value], index) => `${index === 0 ? 'M' : 'L'}${xOf(time)} ${yOf(value)}`)
    .join(' ');
  const text = readout(
    values ?? { duration: curve.durationSeconds, bounce: 0 },
    curve.durationSeconds,
    moments,
  );

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!values) return;
    const box = event.currentTarget.getBoundingClientRect();
    const at = (clientX: number, clientY: number) =>
      springAt(((clientX - box.left) / box.width) * 100, ((clientY - box.top) / box.height) * 100);
    let latest = at(event.clientX, event.clientY);
    setDragging(latest);
    const listening = new AbortController();
    window.addEventListener(
      'pointermove',
      (move) => {
        latest = at(move.clientX, move.clientY);
        setDragging(latest);
      },
      { signal: listening.signal },
    );
    window.addEventListener(
      'pointerup',
      (up) => {
        listening.abort();
        setDragging(null);
        onCommit(at(up.clientX, up.clientY));
      },
      { signal: listening.signal },
    );
    window.addEventListener(
      'pointercancel',
      () => {
        listening.abort();
        setDragging(null);
      },
      { signal: listening.signal },
    );
  };

  const keyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!values || !isNudgeKey(event.key)) return;
    event.preventDefault();
    onCommit(nudge(values, event.key, event.shiftKey));
  };

  const handle = values ? handleOf(values) : null;
  return (
    <div className="flex flex-col gap-1.5">
      <div
        data-curve-box
        onPointerDown={startDrag}
        className={`relative h-28 touch-none select-none rounded-lg bg-surface ${values ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          <path
            d={path}
            fill="none"
            stroke="var(--ink-soft)"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {momentTimes(moments, curve).map((seconds) => (
          <span
            key={seconds}
            aria-hidden="true"
            className="absolute size-1.5 -translate-1/2 rounded-full bg-accent"
            style={{ left: `${xOf(seconds)}%`, top: `${yOf(valueAt(seconds))}%` }}
          />
        ))}
        {handle ? (
          <div
            role="slider"
            tabIndex={0}
            aria-label="Spring duration and bounce"
            aria-valuemin={0.15}
            aria-valuemax={1.2}
            aria-valuenow={values?.duration}
            aria-valuetext={text}
            onKeyDown={keyDown}
            className="absolute size-3.5 -translate-1/2 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.3),0_0_0_0.5px_rgb(0_0_0/0.15)] outline-offset-2 focus-visible:outline-[3px] focus-visible:outline-accent-soft"
            style={{ left: `${handle.x}%`, top: `${handle.y}%` }}
          />
        ) : null}
      </div>
      <p className="m-0 text-[11.5px] text-ink-faint tabular-nums">
        {caption ? `${caption} · ${text}` : text}
      </p>
    </div>
  );
}
