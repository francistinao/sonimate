import { useIntent } from '@sonimate/react';
import { useState } from 'react';
import { usePlayground } from '../config/config-context.tsx';

const revealWidth = 72;

function DeleteRow({ sound, onDelete }: { sound: boolean; onDelete(): void }) {
  const face = useIntent<HTMLDivElement>('swipe', {
    directions: ['left'],
    reveal: revealWidth,
    onSwipe: onDelete,
    ...(sound ? {} : { sound: false }),
  });
  return (
    <div className="delete-row" data-testid="delete-row">
      <button
        type="button"
        className="delete-action"
        data-testid="delete-action"
        onClick={onDelete}
      >
        Delete
      </button>
      <div ref={face} className="delete-row-face" data-testid="delete-row-face">
        Weekly report.pdf
      </div>
    </div>
  );
}

export function SwipeDeleteRow() {
  const { config } = usePlayground();
  const [deleted, setDeleted] = useState(false);
  if (deleted) {
    return (
      <button type="button" data-testid="delete-restore" onClick={() => setDeleted(false)}>
        Restore
      </button>
    );
  }
  return <DeleteRow sound={config.intent.sound} onDelete={() => setDeleted(true)} />;
}
