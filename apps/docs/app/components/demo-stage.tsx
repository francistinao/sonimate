import { type ReactNode, useRef } from 'react';
import { SoundStrip, type Subscribe } from './sound-strip.tsx';

export function DemoStage({
  children,
  tall,
  subscribe,
}: {
  children: ReactNode;
  tall?: boolean;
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
      <div className={`grid place-items-center p-5 ${tall ? 'min-h-64' : 'min-h-44'}`}>
        {children}
      </div>
      <SoundStrip
        stage={stage}
        lastInteraction={lastInteraction}
        {...(subscribe ? { subscribe } : {})}
      />
    </div>
  );
}
