import { ChevronDown } from 'lucide-react';
import type { FocusEvent, PointerEvent, ReactNode } from 'react';
import type { Control, DemoState, Value } from '../demos/types.ts';

export type Update = (key: string, value: Value) => void;

function Segmented({
  label,
  options,
  value,
  onChange,
  onPreview,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange(value: string): void;
  onPreview?(value: string): void;
}) {
  const hovered = (option: string) => (event: PointerEvent) => {
    if (event.pointerType === 'mouse') onPreview?.(option);
  };
  const focused = (option: string) => (event: FocusEvent<HTMLButtonElement>) => {
    if (event.currentTarget.matches(':focus-visible')) onPreview?.(option);
  };
  return (
    <fieldset
      aria-label={label}
      className="m-0 inline-flex min-w-0 flex-wrap rounded-lg border-0 bg-fill p-0.5"
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          onPointerEnter={hovered(option)}
          onFocus={focused(option)}
          className="rounded-[7px] px-2.5 py-1 text-[12px] text-ink-soft transition-colors aria-pressed:bg-raised aria-pressed:text-ink aria-pressed:shadow-[var(--shadow-raised)]"
        >
          {option}
        </button>
      ))}
    </fieldset>
  );
}

function Switch({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange(value: boolean): void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={label}
      onClick={() => onChange(!value)}
      className="relative h-[22px] w-[38px] shrink-0 rounded-full bg-fill transition-colors aria-checked:bg-[#34c759]"
    >
      <span
        className={`absolute top-[2px] left-[2px] size-[18px] rounded-full bg-white shadow-[0_2px_4px_rgb(0_0_0/0.2)] transition-transform duration-200 ${value ? 'translate-x-4' : ''}`}
      />
    </button>
  );
}

function Select({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange(value: string): void;
}) {
  return (
    <span className="relative inline-flex">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="appearance-none rounded-lg bg-raised py-1 pr-7 pl-2.5 text-[12px] shadow-[var(--shadow-raised)]"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        size={13}
        className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-ink-soft"
        aria-hidden
      />
    </span>
  );
}

function ControlInput({
  control,
  state,
  update,
  onPreview,
}: {
  control: Control;
  state: DemoState;
  update: Update;
  onPreview?(value: string): void;
}) {
  const value = state[control.key];
  switch (control.kind) {
    case 'segmented':
      return (
        <Segmented
          label={control.label}
          options={control.options}
          value={String(value)}
          onChange={(next) => update(control.key, next)}
          {...(onPreview ? { onPreview } : {})}
        />
      );
    case 'select':
      return (
        <Select
          label={control.label}
          options={control.options}
          value={String(value)}
          onChange={(next) => update(control.key, next)}
        />
      );
    case 'switch':
      return (
        <Switch
          label={control.label}
          value={value === true}
          onChange={(next) => update(control.key, next)}
        />
      );
    case 'slider':
      return (
        <span className="flex items-center gap-2">
          <input
            type="range"
            aria-label={control.label}
            min={control.min}
            max={control.max}
            step={control.step}
            value={Number(value)}
            onChange={(event) => update(control.key, Number(event.target.value))}
            className="w-28 accent-[var(--accent)]"
          />
          <span className="w-12 text-right font-mono text-[11px] text-ink-soft tabular-nums">
            {Number(value)}
            {control.unit ?? ''}
          </span>
        </span>
      );
  }
}

export function ControlRow({
  control,
  state,
  update,
  onPreview,
  children,
}: {
  control: Control;
  state: DemoState;
  update: Update;
  onPreview?(value: string): void;
  children?: ReactNode;
}) {
  const enabled = control.enabledWhen?.(state) ?? true;
  const stacked = control.kind === 'segmented' && control.options.length > 3;
  return (
    <div className="border-line border-b-[0.5px] py-2.5 last:border-0">
      <div
        className={`flex min-h-6 gap-x-4 gap-y-2 text-[13px] ${stacked ? 'flex-col items-stretch sm:flex-row sm:items-center sm:justify-between [&_fieldset]:flex-nowrap max-sm:[&_fieldset_button]:flex-1' : 'items-center justify-between'} ${enabled ? '' : 'pointer-events-none opacity-40'}`}
        aria-disabled={!enabled}
      >
        <span className="flex min-w-0 flex-col">
          <span className="text-ink">{control.label}</span>
          {control.hint ? (
            <span className="text-[11.5px] text-ink-faint">{control.hint}</span>
          ) : null}
        </span>
        <ControlInput
          control={control}
          state={state}
          update={update}
          {...(onPreview ? { onPreview } : {})}
        />
      </div>
      {children ? <div className="mt-2.5">{children}</div> : null}
    </div>
  );
}

export function QuickControls({
  controls,
  state,
  update,
}: {
  controls: readonly Control[];
  state: DemoState;
  update: Update;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {controls
        .filter((control) => control.quick)
        .map((control) =>
          control.kind === 'switch' || control.kind === 'slider' ? (
            <span key={control.key} className="flex items-center gap-2 text-[12px] text-ink-soft">
              {control.label}
              <ControlInput control={control} state={state} update={update} />
            </span>
          ) : (
            <ControlInput key={control.key} control={control} state={state} update={update} />
          ),
        )}
    </div>
  );
}
