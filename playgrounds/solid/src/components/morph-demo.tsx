import { createSignal, For, flush } from 'solid-js';
import { morph } from 'sonimate/layout';

const tiles = ['Photos', 'Music', 'Notes', 'Maps', 'Mail', 'Files'];

export function MorphDemo() {
  const [layout, setLayout] = createSignal<'grid' | 'list'>('grid');
  let board: HTMLUListElement | undefined;

  const toggle = () => {
    const items = [...(board?.children ?? [])].filter((child) => child instanceof HTMLElement);
    void morph(items, async () => {
      setLayout((current) => (current === 'grid' ? 'list' : 'grid'));
      flush();
    });
  };

  return (
    <div class="morph-demo">
      <button type="button" class="button" data-testid="morph-toggle" onClick={toggle}>
        Show as {layout() === 'grid' ? 'list' : 'grid'}
      </button>
      <ul
        ref={(element) => (board = element)}
        class={`morph-board ${layout()}`}
        data-testid="morph-board"
        data-layout={layout()}
      >
        <For each={tiles}>{(tile) => <li>{tile}</li>}</For>
      </ul>
    </div>
  );
}
