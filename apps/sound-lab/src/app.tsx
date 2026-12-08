import {
  type CueName,
  createAudio,
  crisp,
  cueNames,
  type MaterialName,
  materials,
  soft,
  type Travel,
} from '@sonimate/audio';
import { useEffect, useRef, useState } from 'react';
import { CuePanel } from './cue-panel.tsx';
import { MaterialPanel } from './material-panel.tsx';
import { type LabState, loadSaved, save } from './saved-state.ts';
import { materialsToSource, paletteToSource } from './to-source.ts';

const travels = ['none', 'left', 'right', 'up', 'down'] as const;
const palettes = [soft, crisp] as const;

const materialNames = Object.keys(materials).filter((key): key is MaterialName => key in materials);

export function App() {
  const [paletteName, setPaletteName] = useState(soft.name);
  const [saved, setSaved] = useState<LabState>(() => loadSaved());
  const [working, setWorking] = useState<LabState>(saved);
  const [showing, setShowing] = useState<'working' | 'saved'>('working');
  const [source, setSource] = useState('');
  const [travel, setTravel] = useState<Travel | 'none'>('none');
  const [engine] = useState(() =>
    createAudio({ materials: saved.materials, palette: saved.palette }),
  );
  const [comparing] = useState(() => createAudio());
  const root = useRef<HTMLDivElement>(null);
  const shown = showing === 'working' ? working : saved;
  const other = palettes.find((palette) => palette.name !== paletteName) ?? soft;

  useEffect(() => {
    comparing.configure({ palette: other });
  }, [comparing, other]);

  useEffect(() => comparing.unlockOnFirstGesture(), [comparing]);

  const switchPalette = (name: string) => {
    const base = palettes.find((palette) => palette.name === name);
    if (!base) return;
    const next = loadSaved(base);
    setPaletteName(base.name);
    setSaved(next);
    setWorking(next);
    setShowing('working');
  };

  useEffect(() => {
    engine.configure({ materials: shown.materials, palette: shown.palette });
  }, [engine, shown]);

  useEffect(() => engine.unlockOnFirstGesture(), [engine]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      root.current?.setAttribute('data-active-voices', String(engine.activeVoices));
      frame = requestAnimationFrame(update);
    };
    update();
    return () => cancelAnimationFrame(frame);
  }, [engine]);

  const edit = (next: LabState) => {
    setWorking(next);
    setShowing('working');
  };

  const play = (cue: CueName, variant: number) => {
    void engine.play(cue, travel === 'none' ? { variant } : { variant, travel });
  };

  const copy = () => {
    const text = `${materialsToSource(working.materials)}\n${paletteToSource(working.palette)}`;
    setSource(text);
    void navigator.clipboard?.writeText(text).catch(() => {});
  };

  return (
    <div ref={root} className="lab" data-testid="sound-lab" data-active-voices="0">
      <header className="toolbar">
        <h1>Sonimate sound-lab</h1>
        <button
          type="button"
          data-testid="ab-toggle"
          onClick={() => setShowing(showing === 'working' ? 'saved' : 'working')}
        >
          {showing === 'working' ? 'A: working' : 'B: saved'}
        </button>
        <button
          type="button"
          onClick={() => {
            save(working);
            setSaved(working);
          }}
        >
          Save
        </button>
        <label>
          Palette{' '}
          <select
            data-testid="palette"
            value={paletteName}
            onChange={(event) => switchPalette(event.target.value)}
          >
            {palettes.map((palette) => (
              <option key={palette.name} value={palette.name}>
                {palette.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Travel{' '}
          <select
            data-testid="travel"
            value={travel}
            onChange={(event) => {
              const next = travels.find((option) => option === event.target.value);
              if (next) setTravel(next);
            }}
          >
            {travels.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={copy}>
          Copy as code
        </button>
      </header>
      {source && <textarea className="source" readOnly value={source} />}
      <h2 className="group">Cues</h2>
      <div className="grid">
        {cueNames.map((name) => (
          <CuePanel
            key={name}
            name={name}
            cue={shown.palette.cues[name]}
            locked={showing === 'saved'}
            onPlay={(variant) => play(name, variant)}
            compareWith={other.name}
            onCompare={() => void comparing.play(name)}
            onChange={(cue) =>
              edit({
                ...working,
                palette: { ...working.palette, cues: { ...working.palette.cues, [name]: cue } },
              })
            }
          />
        ))}
      </div>
      <h2 className="group">Materials</h2>
      <div className="grid">
        {materialNames.map((name) => (
          <MaterialPanel
            key={name}
            name={name}
            material={shown.materials[name]}
            locked={showing === 'saved'}
            onChange={(material) =>
              edit({ ...working, materials: { ...working.materials, [name]: material } })
            }
          />
        ))}
      </div>
    </div>
  );
}
