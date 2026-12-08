import type { ReactNode } from 'react';

export function DemoStage({ children, tall }: { children: ReactNode; tall?: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-[linear-gradient(var(--stage-top),var(--stage-bottom))] shadow-[var(--shadow-raised)]">
      <div className={`grid place-items-center p-5 ${tall ? 'min-h-64' : 'min-h-44'}`}>
        {children}
      </div>
    </div>
  );
}
