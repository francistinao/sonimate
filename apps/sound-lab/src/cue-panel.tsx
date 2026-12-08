import {
  type CueEvent,
  type CueName,
  isSweep,
  type MaterialName,
  materials,
  type PaletteCue,
  type Strike,
  type Sweep,
} from '@sonimate/audio';
import { Slider } from './slider.tsx';

interface CuePanelProps {
  name: CueName;
  cue: PaletteCue;
  locked: boolean;
  onChange: (cue: PaletteCue) => void;
  onPlay: (variant: number) => void;
  compareWith: string;
  onCompare: () => void;
}

const materialNames = Object.keys(materials).filter((key): key is MaterialName => key in materials);
const variantNumbers = [1, 2, 3, 4];

interface StrikeFieldsProps {
  name: CueName;
  index: number;
  strike: Strike;
  locked: boolean;
  onChange: (strike: Strike) => void;
}

function StrikeFields({ name, index, strike, locked, onChange }: StrikeFieldsProps) {
  return (
    <fieldset>
      <legend>Strike {index + 1}</legend>
      <label>
        Material{' '}
        <select
          data-testid={`cue-${name}-${index}-material`}
          value={strike.material}
          disabled={locked}
          onChange={(event) => {
            const material = materialNames.find((option) => option === event.target.value);
            if (material) onChange({ ...strike, material });
          }}
        >
          {materialNames.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <Slider
        disabled={locked}
        testId={`cue-${name}-${index}-at`}
        label="At s"
        min={0}
        max={0.3}
        step={0.005}
        value={strike.atSeconds}
        onChange={(atSeconds) => onChange({ ...strike, atSeconds })}
      />
      <Slider
        disabled={locked}
        testId={`cue-${name}-${index}-pitch`}
        label="Pitch"
        min={0.5}
        max={2}
        step={0.01}
        value={strike.pitch ?? 1}
        onChange={(pitch) => onChange({ ...strike, pitch })}
      />
      <Slider
        disabled={locked}
        testId={`cue-${name}-${index}-gain`}
        label="Gain"
        min={0}
        max={1.5}
        step={0.01}
        value={strike.gain ?? 1}
        onChange={(gain) => onChange({ ...strike, gain })}
      />
    </fieldset>
  );
}

interface SweepFieldsProps {
  name: CueName;
  index: number;
  sweep: Sweep;
  locked: boolean;
  onChange: (sweep: Sweep) => void;
}

const sweepRanges = [
  { field: 'at', key: 'atSeconds', label: 'At s', min: 0, max: 0.3, step: 0.005 },
  {
    field: 'duration',
    key: 'durationSeconds',
    label: 'Duration s',
    min: 0.05,
    max: 0.45,
    step: 0.005,
  },
  { field: 'from', key: 'fromHz', label: 'From Hz', min: 250, max: 2400, step: 10 },
  { field: 'to', key: 'toHz', label: 'To Hz', min: 250, max: 2400, step: 10 },
  { field: 'q', key: 'q', label: 'Q', min: 0.5, max: 4, step: 0.05 },
  { field: 'peak', key: 'peakAt', label: 'Peak at', min: 0.05, max: 0.95, step: 0.01 },
] as const;

function SweepFields({ name, index, sweep, locked, onChange }: SweepFieldsProps) {
  return (
    <fieldset>
      <legend>Sweep {index + 1}</legend>
      {sweepRanges.map((range) => (
        <Slider
          key={range.field}
          disabled={locked}
          testId={`cue-${name}-${index}-${range.field}`}
          label={range.label}
          min={range.min}
          max={range.max}
          step={range.step}
          value={sweep[range.key]}
          onChange={(value) => onChange({ ...sweep, [range.key]: value })}
        />
      ))}
      <Slider
        disabled={locked}
        testId={`cue-${name}-${index}-gain`}
        label="Gain"
        min={0}
        max={1.5}
        step={0.01}
        value={sweep.gain ?? 1}
        onChange={(gain) => onChange({ ...sweep, gain })}
      />
    </fieldset>
  );
}

export function CuePanel({
  name,
  cue,
  locked,
  onChange,
  onPlay,
  compareWith,
  onCompare,
}: CuePanelProps) {
  const setEvent = (index: number, next: CueEvent) =>
    onChange({ ...cue, strikes: cue.strikes.map((s, i) => (i === index ? next : s)) });

  return (
    <section className="panel">
      <h2>{name}</h2>
      {cue.strikes.map((event, index) =>
        isSweep(event) ? (
          <SweepFields
            key={`${name}-${index}`}
            name={name}
            index={index}
            sweep={event}
            locked={locked}
            onChange={(sweep) => setEvent(index, sweep)}
          />
        ) : (
          <StrikeFields
            key={`${name}-${index}`}
            name={name}
            index={index}
            strike={event}
            locked={locked}
            onChange={(strike) => setEvent(index, strike)}
          />
        ),
      )}
      <div className="variants">
        {variantNumbers.map((variant) => (
          <button
            key={variant}
            type="button"
            data-testid={`cue-${name}-play-${variant}`}
            onClick={() => onPlay(variant - 1)}
          >
            Play {variant}
          </button>
        ))}
        <button type="button" data-testid={`cue-${name}-compare`} onClick={onCompare}>
          Play in {compareWith}
        </button>
      </div>
    </section>
  );
}
