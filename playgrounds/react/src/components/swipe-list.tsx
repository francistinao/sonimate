import { useIntent } from '@sonimate/react';
import { useState } from 'react';
import { usePlayground } from '../config/config-context.tsx';

const messages = [
  { id: 'lunch', text: 'Lunch on Friday?' },
  { id: 'deploy', text: 'Deploy finished' },
  { id: 'review', text: 'Review requested' },
];

function SwipeCard({
  text,
  sound,
  onDismiss,
}: {
  text: string;
  sound: boolean;
  onDismiss(): void;
}) {
  const card = useIntent<HTMLLIElement>('swipe', {
    onSwipe: onDismiss,
    ...(sound ? {} : { sound: false }),
  });
  return (
    <li ref={card} className="swipe-card">
      {text}
    </li>
  );
}

export function SwipeList() {
  const { config } = usePlayground();
  const [gone, setGone] = useState<readonly string[]>([]);
  const visible = messages.filter((message) => !gone.includes(message.id));
  return (
    <div className="swipe-list">
      <ul data-testid="swipe-list">
        {visible.map((message) => (
          <SwipeCard
            key={message.id}
            text={message.text}
            sound={config.intent.sound}
            onDismiss={() => setGone((current) => [...current, message.id])}
          />
        ))}
      </ul>
      <button
        type="button"
        data-testid="swipe-undo"
        disabled={gone.length === 0}
        onClick={() => setGone((current) => current.slice(0, -1))}
      >
        Undo
      </button>
    </div>
  );
}
