import { useAnimate } from '@sonimate/react';
import { useState } from 'react';
import { play } from 'sonimate';
import { usePlayground } from '../config/config-context.tsx';

const stars = [1, 2, 3, 4, 5];

function Star({
  value,
  lit,
  onHover,
  onPick,
}: {
  value: number;
  lit: boolean;
  onHover(element: HTMLButtonElement): void;
  onPick(element: HTMLButtonElement, pop: () => void): void;
}) {
  const { config } = usePlayground();
  const [star, animate] = useAnimate<HTMLButtonElement>();
  const pop = () => {
    if (config.intent.motion) animate({ scale: [1, 1.35, 1] }, { transition: 'bouncy' });
  };
  return (
    <button
      ref={star}
      type="button"
      className="star"
      data-lit={lit}
      aria-label={`${value} star${value > 1 ? 's' : ''}`}
      onPointerEnter={(event) => onHover(event.currentTarget)}
      onClick={(event) => onPick(event.currentTarget, pop)}
    >
      ★
    </button>
  );
}

export function StarRating() {
  const { config } = usePlayground();
  const [rating, setRating] = useState(0);
  const [preview, setPreview] = useState(0);
  const shown = preview || rating;
  const audible = config.intent.sound;

  return (
    <fieldset className="stars" aria-label="Rating" onPointerLeave={() => setPreview(0)}>
      {stars.map((value) => (
        <Star
          key={value}
          value={value}
          lit={value <= shown}
          onHover={(element) => {
            setPreview(value);
            if (audible) void play('tick', { element, pitch: 0.8 + value * 0.1, gainDb: -6 });
          }}
          onPick={(element, pop) => {
            setRating(value);
            pop();
            if (audible) void play(value >= 4 ? 'success' : 'tap', { element });
          }}
        />
      ))}
      <span className="stars-label">{rating ? `${rating} / 5` : 'Not rated'}</span>
    </fieldset>
  );
}
