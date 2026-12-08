import { useIntent } from '@sonimate/react';
import { useEffect, useRef } from 'react';
import { usePlayground } from '../config/config-context.tsx';

const visibleMs = 3000;

export function Toast({ message }: { message: string }) {
  const { intentOptions } = usePlayground();
  const toast = useIntent<HTMLOutputElement>('notify', intentOptions);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = () => {
    void toast.show();
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void toast.hide(), visibleMs);
  };

  return (
    <>
      <button type="button" className="button" data-testid="toast-trigger" onClick={show}>
        Show toast
      </button>
      <output ref={toast} className="toast" data-testid="toast" hidden>
        {message}
      </output>
    </>
  );
}
