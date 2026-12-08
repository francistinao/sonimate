import { CopyButton } from './code-block.tsx';

export function InstallCommand({ command }: { command: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-xl bg-fill py-1.5 pr-1.5 pl-4 font-mono text-[13px]">
      <span className="text-ink-faint">$</span>
      {command}
      <CopyButton code={command} />
    </span>
  );
}
