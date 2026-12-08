import { type ReactNode, useRef } from 'react';
import { SoundStrip, type Subscribe } from './sound-strip.tsx';

export function DemoStage({
  children,
  tall,
  hint,
  subscribe,
}: {
  children: ReactNode;
  tall?: boolean;
  hint?: string;
  subscribe?: Subscribe;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const lastInteraction = useRef<number | null>(null);
  const touched = () => {
    lastInteraction.current = performance.now();
  };
  return (
    <div
      ref={stage}
      onPointerDownCapture={touched}
      onKeyDownCapture={touched}
      className="overflow-hidden rounded-2xl bg-[linear-gradient(var(--stage-top),var(--stage-bottom))] shadow-[var(--shadow-raised)]"
    >
      <div
        className={`grid place-items-center gap-3 p-5 ${tall ? 'min-h-64' : 'min-h-44'} ${hint ? 'grid-rows-[1fr_auto] pb-3' : ''}`}
      >
        {children}
        {hint ? (
          <p className="m-0 text-[11.5px] text-ink-faint pointer-coarse:hidden">{hint}</p>
        ) : null}
      </div>
      <SoundStrip
        stage={stage}
        lastInteraction={lastInteraction}
        {...(subscribe ? { subscribe } : {})}
      />
    </div>
  );
}
