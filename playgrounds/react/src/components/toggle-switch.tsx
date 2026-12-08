import { useIntent } from '@sonimate/react';
import { useState } from 'react';

export function ToggleSwitch({ label }: { label: string }) {
  const [checked, setChecked] = useState(false);
  return (
    <button
      ref={useIntent<HTMLButtonElement>('toggle')}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="switch"
      data-testid="toggle-switch"
      onClick={() => setChecked((value) => !value)}
    >
      <span className="switch-thumb" data-part="thumb" data-testid="toggle-thumb" />
    </button>
  );
}
