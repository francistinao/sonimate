import { useState } from 'react';
import { cueNames, play } from 'sonimate';

export function CueBoard() {
  const [gainDb, setGainDb] = useState(0);
  const [pitch, setPitch] = useState(1);
  const [pan, setPan] = useState(0);

  return (
    <div className="cue-board">
      <div className="cue-grid">
        {cueNames.map((cue) => (
          <button
            key={cue}
            type="button"
            className="chip"
            onClick={(event) =>
              void play(cue, {
                element: event.currentTarget,
                gainDb,
                pitch,
                ...(pan === 0 ? {} : { pan }),
              })
            }
          >
            {cue}
          </button>
        ))}
      </div>
      <div className="cue-sliders">
        <label className="field">
          <span>
            gainDb <output>{gainDb}</output>
          </span>
          <input
            type="range"
            min={-24}
            max={6}
            step={1}
            value={gainDb}
            onChange={(event) => setGainDb(Number(event.target.value))}
          />
        </label>
        <label className="field">
          <span>
            pitch <output>{pitch}</output>
          </span>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.05}
            value={pitch}
            onChange={(event) => setPitch(Number(event.target.value))}
          />
        </label>
        <label className="field">
          <span>
            pan <output>{pan === 0 ? 'auto' : pan}</output>
          </span>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.1}
            value={pan}
            onChange={(event) => setPan(Number(event.target.value))}
          />
        </label>
      </div>
    </div>
  );
}
