import type { ReactNode } from 'react';
import { cueNames } from 'sonimate';
import { usePlayground } from './config-context.tsx';
import {
  audioOptionsOf,
  describeOptions,
  dragOptionsOf,
  easeNames,
  presenceStyleNames,
  presenceStyles,
  transitionModes,
} from './playground-config.ts';

interface RangeProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange(value: number): void;
  testId?: string;
}

function Range({ label, value, min, max, step, onChange, testId }: RangeProps) {
  return (
    <label className="field">
      <span>
        {label} <output>{value}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        data-testid={testId}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

interface SelectProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  onChange(value: T): void;
}

function Select<T extends string>({ label, value, options, onChange }: SelectProps<T>) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange(value: boolean): void;
}) {
  return (
    <label className="check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

function Group({ title, code, children }: { title: string; code: string; children: ReactNode }) {
  return (
    <fieldset className="group">
      <legend>
        {title} <code>{code}</code>
      </legend>
      {children}
    </fieldset>
  );
}

export function ConfigPanel() {
  const { config, update, reset, intentOptions } = usePlayground();
  const { audio, motion, intent, drag, enter, icon, presence, hover } = config;
  const readout = {
    configureAudio: audioOptionsOf(audio),
    intentOptions,
    drag: dragOptionsOf(config, { width: 200, height: 100 }),
    enter: { ...intentOptions, stagger: enter.stagger },
    icon: { ...intentOptions, trigger: icon.trigger },
    presence: { enter: presenceStyles[presence.style], exit: presenceStyles[presence.style] },
    hover: { cue: hover.cue, gainDb: hover.gainDb },
  };

  return (
    <aside className="panel" aria-label="Configuration">
      <header className="panel-head">
        <h2>Configuration</h2>
        <button type="button" className="link" onClick={reset}>
          Reset
        </button>
      </header>

      <Group title="Audio" code="configureAudio()">
        <div className="row">
          <button
            type="button"
            role="switch"
            aria-checked={!audio.muted}
            className="switch"
            data-testid="sound-switch"
            aria-label="Sound"
            onClick={() => update('audio', { muted: !audio.muted })}
          >
            <span className="switch-thumb" style={{ translate: audio.muted ? '0px' : '20px' }} />
          </button>
          <span>{audio.muted ? 'muted' : 'sound on'}</span>
        </div>
        <Range
          label="volume"
          value={audio.volume}
          min={0}
          max={1}
          step={0.05}
          testId="volume"
          onChange={(volume) => update('audio', { volume })}
        />
        <Range
          label="categories.feedback"
          value={audio.feedback}
          min={0}
          max={1}
          step={0.05}
          onChange={(feedback) => update('audio', { feedback })}
        />
        <Range
          label="categories.motion"
          value={audio.motion}
          min={0}
          max={1}
          step={0.05}
          onChange={(value) => update('audio', { motion: value })}
        />
        <Range
          label="categories.notification"
          value={audio.notification}
          min={0}
          max={1}
          step={0.05}
          onChange={(notification) => update('audio', { notification })}
        />
        <Range
          label="latencyOffsetMs"
          value={audio.latencyOffsetMs}
          min={-50}
          max={50}
          step={1}
          onChange={(latencyOffsetMs) => update('audio', { latencyOffsetMs })}
        />
      </Group>

      <Group title="Intent" code="IntentOptions">
        <Check
          label="sound"
          checked={intent.sound}
          onChange={(sound) => update('intent', { sound })}
        />
        <Check
          label="motion"
          checked={intent.motion}
          onChange={(value) => update('intent', { motion: value })}
        />
        <Select
          label="transition"
          value={motion.mode}
          options={transitionModes}
          onChange={(mode) => update('motion', { mode })}
        />
        {motion.mode === 'spring' && (
          <>
            <Range
              label="duration"
              value={motion.springDuration}
              min={0.1}
              max={1.5}
              step={0.05}
              onChange={(springDuration) => update('motion', { springDuration })}
            />
            <Range
              label="bounce"
              value={motion.bounce}
              min={0}
              max={0.6}
              step={0.05}
              onChange={(bounce) => update('motion', { bounce })}
            />
          </>
        )}
        {motion.mode === 'tween' && (
          <>
            <Range
              label="duration"
              value={motion.tweenDuration}
              min={0.05}
              max={1.5}
              step={0.05}
              onChange={(tweenDuration) => update('motion', { tweenDuration })}
            />
            <Select
              label="ease"
              value={motion.ease}
              options={easeNames}
              onChange={(ease) => update('motion', { ease })}
            />
          </>
        )}
      </Group>

      <Group title="Drag" code="DragIntentOptions">
        <Select
          label="axis"
          value={drag.axis}
          options={['both', 'x', 'y'] as const}
          onChange={(axis) => update('drag', { axis })}
        />
        <Check
          label="elastic"
          checked={drag.elastic}
          onChange={(elastic) => update('drag', { elastic })}
        />
        <Check
          label="momentum"
          checked={drag.momentum}
          onChange={(momentum) => update('drag', { momentum })}
        />
        <Check label="snap" checked={drag.snap} onChange={(snap) => update('drag', { snap })} />
        <Select
          label="reducedMotion"
          value={drag.reducedMotion}
          options={['user', 'always', 'never'] as const}
          onChange={(reducedMotion) => update('drag', { reducedMotion })}
        />
      </Group>

      <Group title="Lists & icons" code="EnterOptions · IconOptions · Presence">
        <Range
          label="stagger"
          value={enter.stagger}
          min={0}
          max={0.2}
          step={0.01}
          onChange={(stagger) => update('enter', { stagger })}
        />
        <Select
          label="icon trigger"
          value={icon.trigger}
          options={['click', 'hover', 'manual'] as const}
          onChange={(trigger) => update('icon', { trigger })}
        />
        <Select
          label="presence style"
          value={presence.style}
          options={presenceStyleNames}
          onChange={(style) => update('presence', { style })}
        />
      </Group>

      <Group title="Hover" code="animate() · play()">
        <Range
          label="scale"
          value={hover.scale}
          min={1}
          max={1.1}
          step={0.01}
          onChange={(scale) => update('hover', { scale })}
        />
        <Range
          label="lift (px)"
          value={hover.lift}
          min={0}
          max={12}
          step={1}
          onChange={(lift) => update('hover', { lift })}
        />
        <Select
          label="cue"
          value={hover.cue}
          options={['none', ...cueNames]}
          onChange={(cue) => update('hover', { cue })}
        />
        <Range
          label="gainDb"
          value={hover.gainDb}
          min={-24}
          max={0}
          step={1}
          onChange={(gainDb) => update('hover', { gainDb })}
        />
      </Group>

      <p className="hint">
        prefers-reduced-motion follows your OS setting, or DevTools → Rendering → Emulate.
      </p>

      <details className="readout">
        <summary>Options passed to the package</summary>
        <pre>{describeOptions(readout, motion.ease)}</pre>
      </details>
    </aside>
  );
}
