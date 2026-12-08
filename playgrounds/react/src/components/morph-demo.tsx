import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { morph } from 'sonimate/layout';
import { usePlayground } from '../config/config-context.tsx';

const tiles = ['Photos', 'Music', 'Notes', 'Maps', 'Mail', 'Files'];

export function MorphDemo() {
  const { config } = usePlayground();
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const board = useRef<HTMLUListElement>(null);

  const toggle = () => {
    const items = [...(board.current?.children ?? [])].filter(
      (child) => child instanceof HTMLElement,
    );
    morph(
      items,
      () => flushSync(() => setLayout((current) => (current === 'grid' ? 'list' : 'grid'))),
      {
        motion: config.intent.motion,
        ...(config.intent.sound ? {} : { sound: false as const }),
      },
    );
  };

  return (
    <div className="morph-demo">
      <button type="button" className="button" data-testid="morph-toggle" onClick={toggle}>
        Show as {layout === 'grid' ? 'list' : 'grid'}
      </button>
      <ul
        ref={board}
        className={`morph-board ${layout}`}
        data-testid="morph-board"
        data-layout={layout}
      >
        {tiles.map((tile) => (
          <li key={tile}>{tile}</li>
        ))}
      </ul>
    </div>
  );
}
