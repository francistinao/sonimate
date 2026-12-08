import { useState } from 'react';
import { useAnimate } from '../use-animate.ts';

const thumbTravel = '20px';

export function ToggleSwitch({ label }: { label: string }) {
  const [checked, setChecked] = useState(false);
  const [thumb, run] = useAnimate();
  const flip = () => {
    const next = !checked;
    setChecked(next);
    run(
      { translate: next ? thumbTravel : '0px' },
      { transition: 'snappy', sound: { start: next ? 'toggleOn' : 'toggleOff' } },
    );
  };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="switch"
      data-testid="toggle-switch"
      onClick={flip}
    >
      <span ref={thumb} className="switch-thumb" data-testid="toggle-thumb" />
    </button>
  );
}
