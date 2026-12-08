import { useIntent } from '@sonimate/react';
import { BookOpen, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { demoById } from '../demos/index.ts';
import type { Demo } from '../demos/types.ts';
import { useDemoState } from '../demos/use-demo-state.ts';
import { CodePanel } from './code-panel.tsx';
import { ControlRow } from './controls.tsx';
import { DemoStage } from './demo-stage.tsx';

export function DemoWorkbench({ demo }: { demo: Demo }) {
  const [state, update] = useDemoState(demo);
  const { Stage } = demo;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-4">
        <DemoStage tall>
          <Stage state={state} />
        </DemoStage>
        <CodePanel snippets={demo.code(state)} />
      </div>
      <div className="h-fit rounded-2xl bg-raised px-4 py-1 shadow-[var(--shadow-raised)]">
        {demo.controls.map((control) => (
          <ControlRow key={control.key} control={control} state={state} update={update} />
        ))}
      </div>
    </div>
  );
}

function SheetBody({ demo, onClose }: { demo: Demo; onClose(): void }) {
  return (
    <div className="flex max-h-[92dvh] flex-col">
      <header className="flex items-center gap-3 border-line border-b px-5 py-3">
        <div className="min-w-0">
          <h2 className="m-0 font-semibold text-[17px]">{demo.title}</h2>
          <p className="m-0 text-[12.5px] text-ink-soft">{demo.tagline}</p>
        </div>
        <Link
          to={`/docs/${demo.id}`}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] text-accent hover:bg-accent-soft"
        >
          <BookOpen size={15} aria-hidden />
          Docs
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close playground"
          className="grid size-7 place-items-center rounded-full bg-fill text-ink-soft"
        >
          <X size={15} aria-hidden />
        </button>
      </header>
      <div className="overflow-y-auto bg-surface p-4 sm:p-6">
        <DemoWorkbench key={demo.id} demo={demo} />
      </div>
    </div>
  );
}

export function PlaygroundSheet() {
  const [params, setParams] = useSearchParams();
  const demo = demoById(params.get('play') ?? '');
  const [shown, setShown] = useState(demo);
  if (demo && demo !== shown) setShown(demo);
  const sheet = useIntent<HTMLDialogElement>('open');
  const close = () =>
    setParams(
      (current) => {
        current.delete('play');
        return current;
      },
      { preventScrollReset: true },
    );

  useEffect(() => {
    if (demo) void sheet.show();
    else void sheet.hide();
  }, [demo, sheet]);

  return (
    <dialog
      ref={sheet}
      className="sheet-dialog"
      aria-label={shown ? `${shown.title} playground` : 'Playground'}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      {shown ? <SheetBody demo={shown} onClose={close} /> : null}
    </dialog>
  );
}
