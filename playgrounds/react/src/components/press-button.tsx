import type { ReactNode } from 'react';

export function PressButton({ children }: { children: ReactNode }) {
  return (
    <button type="button" className="button" data-testid="press-button">
      {children}
    </button>
  );
}
