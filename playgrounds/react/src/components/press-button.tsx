import type { ReactNode } from 'react';
import { useAnimate } from '../use-animate.ts';

export function PressButton({ children }: { children: ReactNode }) {
  const [ref, run] = useAnimate();
  const release = () => run({ scale: 1 }, { transition: 'snappy', sound: { start: 'release' } });
  return (
    <button
      ref={ref}
      type="button"
      className="button"
      data-testid="press-button"
      onPointerDown={() =>
        run({ scale: 0.97 }, { transition: 'snappy', sound: { start: 'press' } })
      }
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
    >
      {children}
    </button>
  );
}
