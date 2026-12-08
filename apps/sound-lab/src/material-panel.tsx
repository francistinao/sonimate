import type { Material, MaterialName, Mode } from '@sonimate/audio';
import { Slider } from './slider.tsx';

interface MaterialPanelProps {
  name: MaterialName;
  material: Material;
  locked: boolean;
  onChange: (material: Material) => void;
}

const newMode: Mode = { hz: 800, gain: 0.3, decaySeconds: 0.02 };

export function MaterialPanel({ name, material, locked, onChange }: MaterialPanelProps) {
  const id = (field: string) => `material-${name}-${field}`;
  const setMode = (index: number, mode: Mode) =>
    onChange({ ...material, modes: material.modes.map((m, i) => (i === index ? mode : m)) });
  const setNoise = (noise: Partial<Material['noise']>) =>
    onChange({ ...material, noise: { ...material.noise, ...noise } });

  return (
    <section className="panel">
      <h2>{name}</h2>
      {material.modes.map((mode, index) => (
        <fieldset key={`${name}-${index}`}>
          <legend>Mode {index + 1}</legend>
          <Slider
            disabled={locked}
            testId={id(`mode-${index}-hz`)}
            label="Hz"
            min={50}
            max={2700}
            step={1}
            value={mode.hz}
            onChange={(hz) => setMode(index, { ...mode, hz })}
          />
          <Slider
            disabled={locked}
            testId={id(`mode-${index}-gain`)}
            label="Gain"
            min={0}
            max={1.5}
            step={0.01}
            value={mode.gain}
            onChange={(gain) => setMode(index, { ...mode, gain })}
          />
          <Slider
            disabled={locked}
            testId={id(`mode-${index}-decay`)}
            label="Decay s"
            min={0.001}
            max={0.6}
            step={0.001}
            value={mode.decaySeconds}
            onChange={(decaySeconds) => setMode(index, { ...mode, decaySeconds })}
          />
          <button
            type="button"
            disabled={locked}
            onClick={() =>
              onChange({ ...material, modes: material.modes.filter((_, i) => i !== index) })
            }
          >
            Remove mode
          </button>
        </fieldset>
      ))}
      <button
        type="button"
        disabled={locked}
        onClick={() => onChange({ ...material, modes: [...material.modes, newMode] })}
      >
        Add mode
      </button>
      <fieldset>
        <legend>Contact noise</legend>
        <Slider
          disabled={locked}
          testId={id('noise-gain')}
          label="Gain"
          min={0}
          max={2}
          step={0.01}
          value={material.noise.gain}
          onChange={(gain) => setNoise({ gain })}
        />
        <Slider
          disabled={locked}
          testId={id('noise-decay')}
          label="Decay s"
          min={0.0005}
          max={0.1}
          step={0.0005}
          value={material.noise.decaySeconds}
          onChange={(decaySeconds) => setNoise({ decaySeconds })}
        />
        <Slider
          disabled={locked}
          testId={id('noise-texture')}
          label="Texture"
          min={0}
          max={0.99}
          step={0.01}
          value={material.noise.texture}
          onChange={(texture) => setNoise({ texture })}
        />
      </fieldset>
      <Slider
        disabled={locked}
        testId={id('attack')}
        label="Attack s"
        min={0.0001}
        max={0.003}
        step={0.0001}
        value={material.attackSeconds}
        onChange={(attackSeconds) => onChange({ ...material, attackSeconds })}
      />
      <Slider
        disabled={locked}
        testId={id('tail')}
        label="Tail s"
        min={0.02}
        max={0.8}
        step={0.005}
        value={material.tailSeconds}
        onChange={(tailSeconds) => onChange({ ...material, tailSeconds })}
      />
      <Slider
        disabled={locked}
        testId={id('level')}
        label="Level"
        min={0}
        max={1.5}
        step={0.01}
        value={material.level}
        onChange={(level) => onChange({ ...material, level })}
      />
      <Slider
        disabled={locked}
        testId={id('width')}
        label="Width"
        min={0}
        max={1}
        step={0.01}
        value={material.width}
        onChange={(width) => onChange({ ...material, width })}
      />
    </section>
  );
}
