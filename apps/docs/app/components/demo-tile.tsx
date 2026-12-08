import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Demo } from '../demos/types.ts';
import { useDemoState } from '../demos/use-demo-state.ts';
import { CodePanel } from './code-panel.tsx';
import { QuickControls } from './controls.tsx';
import { DemoStage } from './demo-stage.tsx';

export function DemoTile({ demo, wide }: { demo: Demo; wide?: boolean }) {
  const [state, update] = useDemoState(demo);
  const { Stage } = demo;
  return (
    <article
      className={`flex min-w-0 flex-col gap-4 rounded-[28px] bg-surface p-5 sm:p-6 ${wide ? 'lg:col-span-2' : ''}`}
    >
      <header>
        <h3 className="m-0 font-semibold text-[21px] tracking-tight">{demo.title}</h3>
        <p className="m-0 mt-0.5 text-[14px] text-ink-soft">{demo.tagline}</p>
      </header>
      <DemoStage>
        <Stage state={state} />
      </DemoStage>
      <QuickControls controls={demo.controls} state={state} update={update} />
      <CodePanel snippets={demo.code(state)} />
      <Link
        to={`?play=${demo.id}`}
        preventScrollReset
        className="mt-auto inline-flex items-center gap-1 self-start text-[14px] text-accent hover:underline"
      >
        Open in playground
        <ArrowRight size={14} aria-hidden />
      </Link>
    </article>
  );
}
