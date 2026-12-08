import { useAnimate } from '@sonimate/react';
import { useState } from 'react';
import { play } from 'sonimate';
import { usePlayground } from '../config/config-context.tsx';

const segmentWidth = 96;

export function SegmentedControl({ options }: { options: readonly string[] }) {
  const { config, transition } = usePlayground();
  const [selected, setSelected] = useState(0);
  const [indicator, animate] = useAnimate<HTMLSpanElement>();

  const choose = (index: number, element: HTMLButtonElement) => {
    if (index === selected) return;
    setSelected(index);
    const translate = `${index * segmentWidth}px 0px`;
    animate(
      { translate },
      {
        transition: config.intent.motion
          ? (transition ?? 'snappy')
          : { type: 'tween', duration: 0 },
      },
    );
    if (config.intent.sound) void play('tick', { element });
  };

  return (
    <fieldset className="segmented" aria-label="View">
      <span ref={indicator} className="segmented-indicator" style={{ width: segmentWidth }} />
      {options.map((option, index) => (
        <button
          key={option}
          type="button"
          aria-pressed={index === selected}
          style={{ width: segmentWidth }}
          onClick={(event) => choose(index, event.currentTarget)}
        >
          {option}
        </button>
      ))}
    </fieldset>
  );
}
