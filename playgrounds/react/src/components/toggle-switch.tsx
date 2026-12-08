import { useIntent } from '@sonimate/react';
import { useState } from 'react';
import { usePlayground } from '../config/config-context.tsx';

export function ToggleSwitch({ label }: { label: string }) {
  const { intentOptions } = usePlayground();
  const [checked, setChecked] = useState(false);
  return (
    <button
      ref={useIntent<HTMLButtonElement>('toggle', intentOptions)}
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
