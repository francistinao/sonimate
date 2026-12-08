import { useIntent } from '@sonimate/react';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { morph } from 'sonimate/layout';
import { usePlayground } from '../config/config-context.tsx';

const names = ['Aurora', 'Basalt', 'Cirrus', 'Dune'];
const step = 10;

function StackCard({
  name,
  index,
  depth,
  sound,
  onDismiss,
}: {
  name: string;
  index: number;
  depth: number;
  sound: boolean;
  onDismiss(): void;
}) {
  const card = useIntent<HTMLDivElement>('swipe', {
    directions: index === 0 ? ['left', 'right'] : [],
    onSwipe: onDismiss,
    ...(sound ? {} : { sound: false }),
  });
  return (
    <div
      ref={card}
      className="stack-card"
      data-testid="stack-card"
      style={{ top: index * step, left: index * step, right: index * step, zIndex: depth - index }}
    >
      {name}
    </div>
  );
}

export function CardStack() {
  const { config } = usePlayground();
  const [cards, setCards] = useState(names);
  const stack = useRef<HTMLDivElement>(null);

  const dismissTop = () => {
    const rest = [...(stack.current?.children ?? [])]
      .slice(1)
      .filter((child) => child instanceof HTMLElement);
    morph(rest, () => flushSync(() => setCards((current) => current.slice(1))), { sound: false });
  };

  return (
    <div className="card-stack">
      <div ref={stack} className="stack">
        {cards.map((name, index) => (
          <StackCard
            key={name}
            name={name}
            index={index}
            depth={cards.length}
            sound={config.intent.sound}
            onDismiss={dismissTop}
          />
        ))}
      </div>
      <button type="button" data-testid="stack-reset" onClick={() => setCards(names)}>
        Reset
      </button>
    </div>
  );
}
