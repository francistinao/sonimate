import { useIntent } from '@sonimate/react';
import type { ReactNode } from 'react';
import { usePlayground } from '../config/config-context.tsx';

export function PressButton({ children }: { children: ReactNode }) {
  const { intentOptions } = usePlayground();
  return (
    <button
      ref={useIntent<HTMLButtonElement>('press', intentOptions)}
      type="button"
      className="button"
      data-testid="press-button"
    >
      {children}
    </button>
  );
}
