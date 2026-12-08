import type { ReactNode } from 'react';

export function DemoStage({ children, tall }: { children: ReactNode; tall?: boolean }) {
  return (
    <div
      className={`grid place-items-center overflow-hidden rounded-2xl bg-raised p-5 shadow-[var(--shadow-raised)] ${tall ? 'min-h-72' : 'min-h-48'}`}
    >
      {children}
    </div>
  );
}
