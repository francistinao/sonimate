import { useAnimate } from '@sonimate/react';
import { play } from 'sonimate';
import { usePlayground } from '../config/config-context.tsx';

export function HoverCard({ title, detail }: { title: string; detail: string }) {
  const { config, transition } = usePlayground();
  const [card, animate] = useAnimate<HTMLButtonElement>();
  const { scale, lift, cue, gainDb } = config.hover;
  const moving = config.intent.motion;
  const options = { transition: transition ?? 'snappy' };

  const raise = (element: HTMLButtonElement) => {
    if (moving) animate({ scale, translate: `0px ${-lift}px` }, options);
    if (cue !== 'none' && config.intent.sound) void play(cue, { element, gainDb });
  };
  const settle = () => {
    if (moving) animate({ scale: 1, translate: '0px 0px' }, options);
  };

  return (
    <button
      ref={card}
      type="button"
      className="hover-card"
      onPointerEnter={(event) => raise(event.currentTarget)}
      onPointerLeave={settle}
      onFocus={(event) => raise(event.currentTarget)}
      onBlur={settle}
    >
      <strong>{title}</strong>
      <span>{detail}</span>
    </button>
  );
}
