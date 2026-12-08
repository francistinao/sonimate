import { useEffect, useState } from 'react';
import { configureAudio } from 'sonimate';

export function SoundControls() {
  const [on, setOn] = useState(true);
  const [volume, setVolume] = useState(1);

  useEffect(() => {
    configureAudio({ muted: !on, volume });
  }, [on, volume]);

  return (
    <div className="sound-controls">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        className="switch"
        data-testid="sound-switch"
        aria-label="Sound"
        onClick={() => setOn((value) => !value)}
      >
        <span className="switch-thumb" style={{ translate: on ? '20px' : '0px' }} />
      </button>
      <label>
        Volume{' '}
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          data-testid="volume"
          onChange={(event) => setVolume(Number(event.target.value))}
        />
      </label>
    </div>
  );
}
