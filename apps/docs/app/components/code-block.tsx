import { Check, Copy } from 'lucide-react';
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { play } from 'sonimate';
import { type CodeLanguage, useHighlighted } from '../lib/highlight.ts';

const copiedMs = 1400;

export function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = (event: MouseEvent<HTMLButtonElement>) => {
    const element = event.currentTarget;
    void navigator.clipboard.writeText(code).then(() => {
      play('success', { element });
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), copiedMs);
    });
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? 'Copied' : 'Copy code'}
      className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-ink-soft hover:bg-fill"
    >
      {copied ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export function HighlightedCode({ code, language }: { code: string; language: CodeLanguage }) {
  const html = useHighlighted(code, language);
  const className =
    'overflow-x-auto px-4 py-3 font-mono text-[12.5px] leading-[1.7] [&_pre]:m-0 [&_pre]:bg-transparent!';
  if (html === null) {
    return (
      <pre className={`m-0 ${className}`}>
        <code>{code}</code>
      </pre>
    );
  }
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function CodeFrame({ header, children }: { header: ReactNode; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl bg-raised shadow-[var(--shadow-raised)]">
      <div className="flex min-h-9 items-center gap-1 border-line border-b px-2">{header}</div>
      {children}
    </div>
  );
}

export function CodeBlock({
  code,
  language,
  title,
}: {
  code: string;
  language: CodeLanguage;
  title?: string;
}) {
  return (
    <CodeFrame
      header={
        <>
          <span className="px-1.5 text-[11.5px] text-ink-soft">{title ?? language}</span>
          <span className="ml-auto">
            <CopyButton code={code} />
          </span>
        </>
      }
    >
      <HighlightedCode code={code} language={language} />
    </CodeFrame>
  );
}
