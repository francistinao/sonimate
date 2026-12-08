import { useIntent } from '@sonimate/react';
import { BookOpen, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { prefersReducedMotion } from 'sonimate';
import { demoById } from '../demos/index.ts';
import { transitionOf } from '../demos/intent-options.ts';
import type { Demo } from '../demos/types.ts';
import { useDemoState } from '../demos/use-demo-state.ts';
import type { CurveTransition } from '../lib/curve.ts';
import { soundOn } from '../lib/sound-flag.ts';
import type { SpringValues } from '../lib/spring-handle.ts';
import { CodePanel } from './code-panel.tsx';
import { ControlRow } from './controls.tsx';
import { DemoStage } from './demo-stage.tsx';
import { SpringEditor } from './spring-editor.tsx';

export function DemoWorkbench({ demo }: { demo: Demo }) {
  const [state, update] = useDemoState(demo);
  const stage = useRef<HTMLDivElement>(null);
  const { Stage, tuning } = demo;
  const replay = (transition: CurveTransition, sound: boolean) => {
    const target = stage.current?.querySelector<HTMLElement>('[data-replay]');
    if (tuning && target) void tuning.replay(target, transition, sound, state);
  };
  const preview = (option: string) => {
    if (option === 'smooth' || option === 'snappy' || option === 'bouncy') {
      if (!prefersReducedMotion()) replay(option, false);
    }
  };
  const commit = ({ duration, bounce }: SpringValues) => {
    update('transition', 'spring');
    update('duration', duration);
    update('bounce', bounce);
    replay({ type: 'spring', duration, bounce }, soundOn(state));
  };
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <DemoStage tall {...(tuning ? { hint: 'Hover a transition to preview it.' } : {})}>
        <div ref={stage} className="contents">
          <Stage state={state} />
        </div>
      </DemoStage>
      <div className="rounded-xl bg-raised px-4 shadow-[var(--shadow-raised)]">
        {demo.controls.map((control) =>
          tuning && control.key === 'transition' ? (
            <ControlRow
              key={control.key}
              control={control}
              state={state}
              update={update}
              onPreview={preview}
            >
              <SpringEditor
                transition={transitionOf(state)}
                moments={tuning.moments(state)}
                {...(tuning.shapes ? { caption: tuning.shapes } : {})}
                onCommit={commit}
              />
            </ControlRow>
          ) : (
            <ControlRow key={control.key} control={control} state={state} update={update} />
          ),
        )}
      </div>
      <CodePanel snippets={demo.code(state)} />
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
