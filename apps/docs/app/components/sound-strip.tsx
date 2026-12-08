import { type RefObject, useEffect, useState } from 'react';
import { onSound, type SoundListener } from 'sonimate';
import { useMuted } from '../lib/sound.ts';
import { belongsToStage, burstOf, envelope, type TracedCue, traceLabel } from '../lib/trace.ts';

export type Subscribe = (listener: SoundListener) => () => void;

const barsPerCue = 10;

export function SoundStrip({
  stage,
  lastInteraction,
  subscribe = onSound,
}: {
  stage: RefObject<HTMLElement | null>;
  lastInteraction: RefObject<number | null>;
  subscribe?: Subscribe;
}) {
  const muted = useMuted();
  const [burst, setBurst] = useState<TracedCue[]>([]);
  if (muted && burst.length > 0) setBurst([]);

  useEffect(
    () =>
      subscribe((event) => {
        const element = stage.current;
        if (event.kind !== 'cue' || !element) return;
        if (!belongsToStage(event, element, lastInteraction.current, performance.now())) return;
        const traced: TracedCue = {
          cue: event.cue,
          startTime: event.startTime,
          duration: event.duration,
          peaks: envelope(event.samples, barsPerCue),
          secondary: false,
        };
        setBurst((current) => burstOf(current, traced));
      }),
    [subscribe, stage, lastInteraction],
  );

  const first = burst[0];
  return (
    <div className="flex h-8 items-center gap-3 border-line border-t-[0.5px] px-4 text-[11.5px]">
      <p aria-live="polite" className="m-0 min-w-0 flex-1 truncate text-ink-faint tabular-nums">
        {traceLabel(burst, muted) || 'Sounds you trigger show here'}
      </p>
      <div
        aria-hidden="true"
        className="flex h-5 w-[120px] shrink-0 items-center justify-end gap-px"
      >
        {first
          ? burst.flatMap((entry, cueIndex) =>
              entry.peaks.map((peak, bin) => (
                <span
                  key={`${entry.startTime}-${bin}`}
                  data-bar
                  className={`strip-bar w-[1.5px] rounded-full ${cueIndex === burst.length - 1 ? 'bg-accent' : 'bg-ink-faint/60'} ${bin === 0 && cueIndex > 0 ? 'ml-1' : ''}`}
                  style={{
                    height: `${Math.max(2, Math.sqrt(peak) * 20)}px`,
                    animationDelay: `${entry.startTime - first.startTime + (bin / barsPerCue) * entry.duration * 1000}ms`,
                  }}
                />
              )),
            )
          : null}
      </div>
    </div>
  );
}
