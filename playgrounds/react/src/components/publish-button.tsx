import { useIntent } from '@sonimate/react';
import { useEffect, useRef, useState } from 'react';
import { play } from 'sonimate';
import { usePlayground } from '../config/config-context.tsx';

const workMs = 900;

export function PublishButton() {
  const { intentOptions, config } = usePlayground();
  const button = useIntent<HTMLButtonElement>('press', intentOptions);
  const done = useIntent<HTMLSpanElement>('success', intentOptions);
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const publish = () => {
    setState('busy');
    timer.current = window.setTimeout(() => {
      setState('done');
      void done.play();
    }, workMs);
  };

  const undo = (element: HTMLButtonElement) => {
    setState('idle');
    if (config.intent.sound) void play('close', { element });
  };

  return (
    <div className="row">
      <button
        ref={button}
        type="button"
        className="button"
        disabled={state === 'busy'}
        aria-busy={state === 'busy'}
        onClick={(event) => (state === 'done' ? undo(event.currentTarget) : publish())}
      >
        {state === 'busy' ? 'Publishing…' : state === 'done' ? 'Unpublish' : 'Publish'}
      </button>
      <span ref={done} className="badge" hidden={state !== 'done'}>
        ✓ Live
      </span>
    </div>
  );
}
