import { useIntent } from '@sonimate/react';
import { Bell, Moon, Trash, Volume2 } from 'lucide-react';
import { type ComponentType, useEffect, useRef, useState } from 'react';
import { MacWindow } from './mac-window.tsx';
import { SoundStrip } from './sound-strip.tsx';

const toastMs = 2200;

function SettingRow({
  icon: Icon,
  tint,
  label,
  initial,
}: {
  icon: ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;
  tint: string;
  label: string;
  initial: boolean;
}) {
  const [on, setOn] = useState(initial);
  const toggle = useIntent<HTMLButtonElement>('toggle');
  return (
    <div className="flex items-center gap-3 px-4 py-2.5">
      <span
        className="grid size-7 place-items-center rounded-md text-white"
        style={{ background: tint }}
      >
        <Icon size={15} aria-hidden />
      </span>
      <span className="flex-1 text-[13px]">{label}</span>
      <button
        ref={toggle}
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => setOn((value) => !value)}
        className="relative h-[22px] w-[38px] rounded-full bg-fill transition-colors duration-200 aria-checked:bg-[#34c759]"
      >
        <span
          data-part="thumb"
          className="absolute top-[2px] left-[2px] size-[18px] rounded-full bg-white shadow-[0_2px_4px_rgb(0_0_0/0.2)]"
        />
      </button>
    </div>
  );
}

function DraftRow() {
  const [gone, setGone] = useState(false);
  const face = useIntent<HTMLDivElement>('swipe', {
    directions: ['left'],
    reveal: 64,
    onSwipe: () => setGone(true),
  });
  if (gone) {
    return (
      <button
        type="button"
        onClick={() => setGone(false)}
        className="w-full px-4 py-3 text-left text-[12.5px] text-accent"
      >
        Draft deleted. Undo
      </button>
    );
  }
  return (
    <div className="relative overflow-hidden">
      <button
        type="button"
        aria-label="Delete draft"
        onClick={() => setGone(true)}
        className="absolute inset-y-1 right-1 grid w-[60px] place-items-center rounded-lg bg-[#ff3b30] text-white"
      >
        <Trash size={16} aria-hidden />
      </button>
      <div
        ref={face}
        className="relative cursor-grab touch-pan-y select-none bg-raised px-4 py-2.5 active:cursor-grabbing"
      >
        <p className="m-0 text-[13px]">Launch notes</p>
        <p className="m-0 text-[12px] text-ink-soft">Swipe left to delete</p>
      </div>
    </div>
  );
}

export function HeroWindow() {
  const save = useIntent<HTMLButtonElement>('press', { scale: 0.94 });
  const toast = useIntent<HTMLOutputElement>('notify');
  const timer = useRef(0);
  const stage = useRef<HTMLDivElement>(null);
  const lastInteraction = useRef<number | null>(null);
  const touched = () => {
    lastInteraction.current = performance.now();
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const saved = () => {
    void toast.show();
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void toast.hide(), toastMs);
  };
  return (
    <div ref={stage} onPointerDownCapture={touched} onKeyDownCapture={touched}>
      <MacWindow
        title="Settings"
        footer={<SoundStrip stage={stage} lastInteraction={lastInteraction} />}
      >
        <div className="relative grid gap-3 bg-surface p-4 sm:grid-cols-2">
          <div className="divide-y divide-[var(--line)] overflow-hidden rounded-xl bg-raised shadow-[var(--shadow-raised)]">
            <SettingRow icon={Bell} tint="#ff3b30" label="Notifications" initial />
            <SettingRow icon={Volume2} tint="#ff9500" label="Interface sounds" initial />
            <SettingRow icon={Moon} tint="#5856d6" label="Focus" initial={false} />
          </div>
          <div className="flex flex-col gap-3">
            <div className="overflow-hidden rounded-xl bg-raised shadow-[var(--shadow-raised)]">
              <DraftRow />
            </div>
            <button ref={save} type="button" onClick={saved} className="mac-button justify-center">
              Save changes
            </button>
          </div>
          <output
            ref={toast}
            hidden
            className="toast-output absolute right-4 bottom-4 left-4 flex items-center gap-2 rounded-xl bg-raised px-3 py-2.5 text-[13px] shadow-[0_8px_30px_rgb(0_0_0/0.15),0_0_0_0.5px_var(--line)] sm:left-auto"
          >
            <span className="size-2 rounded-full bg-[#34c759]" />
            Settings saved
          </output>
        </div>
      </MacWindow>
    </div>
  );
}
