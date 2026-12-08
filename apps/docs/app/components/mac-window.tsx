import type { ReactNode } from 'react';

export function MacWindow({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-xl bg-raised text-left shadow-[0_30px_80px_rgb(0_0_0/0.18),0_0_0_0.5px_var(--line)]">
      <div className="relative flex h-10 items-center gap-2 border-line border-b-[0.5px] bg-surface px-3.5">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
        <span className="-translate-x-1/2 absolute left-1/2 font-semibold text-[13px] text-ink-soft">
          {title}
        </span>
      </div>
      {children}
      {footer}
    </div>
  );
}
