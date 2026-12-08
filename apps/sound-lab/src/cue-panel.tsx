import {
  type CueName,
  type MaterialName,
  materials,
  type PaletteCue,
  type Strike,
} from '@sonimate/audio';
import { Slider } from './slider.tsx';

interface CuePanelProps {
  name: CueName;
  cue: PaletteCue;
  locked: boolean;
  onChange: (cue: PaletteCue) => void;
  onPlay: (variant: number) => void;
}

const materialNames = Object.keys(materials).filter((key): key is MaterialName => key in materials);
const variantNumbers = [1, 2, 3, 4];

export function CuePanel({ name, cue, locked, onChange, onPlay }: CuePanelProps) {
  const setStrike = (index: number, strike: Strike) =>
    onChange({ ...cue, strikes: cue.strikes.map((s, i) => (i === index ? strike : s)) });

  return (
    <section className="panel">
      <h2>{name}</h2>
      {cue.strikes.map((strike, index) => (
        <fieldset key={`${name}-${index}`}>
          <legend>Strike {index + 1}</legend>
          <label>
            Material{' '}
            <select
              data-testid={`cue-${name}-${index}-material`}
              value={strike.material}
              disabled={locked}
              onChange={(event) => {
                const material = materialNames.find((option) => option === event.target.value);
                if (material) setStrike(index, { ...strike, material });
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
            onChange={(atSeconds) => setStrike(index, { ...strike, atSeconds })}
          />
          <Slider
            disabled={locked}
            testId={`cue-${name}-${index}-pitch`}
            label="Pitch"
            min={0.5}
            max={2}
            step={0.01}
            value={strike.pitch ?? 1}
            onChange={(pitch) => setStrike(index, { ...strike, pitch })}
          />
          <Slider
            disabled={locked}
            testId={`cue-${name}-${index}-gain`}
            label="Gain"
            min={0}
            max={1.5}
            step={0.01}
            value={strike.gain ?? 1}
            onChange={(gain) => setStrike(index, { ...strike, gain })}
          />
        </fieldset>
      ))}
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
      </div>
    </section>
  );
}
