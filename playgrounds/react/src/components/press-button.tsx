import { type ReactNode, useRef } from 'react';
import { useAnimate } from '../use-animate.ts';

export function PressButton({ children }: { children: ReactNode }) {
  const [ref, run] = useAnimate();
  const pressed = useRef(false);
  const press = () => {
    pressed.current = true;
    run({ scale: 0.97 }, { transition: 'snappy', sound: { start: 'press' } });
  };
  const release = () => {
    if (!pressed.current) return;
    pressed.current = false;
    run({ scale: 1 }, { transition: 'snappy', sound: { start: 'release' } });
  };
  return (
    <button
      ref={ref}
      type="button"
      className="button"
      data-testid="press-button"
      onPointerDown={press}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
    >
      {children}
    </button>
  );
}
