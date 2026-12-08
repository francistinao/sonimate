import { useIntent } from '@sonimate/react';
import type { ReactNode } from 'react';

export function PressButton({ children }: { children: ReactNode }) {
  return (
    <button
      ref={useIntent<HTMLButtonElement>('press')}
      type="button"
      className="button"
      data-testid="press-button"
    >
      {children}
    </button>
  );
}
