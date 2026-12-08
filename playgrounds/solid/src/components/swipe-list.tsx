import { intent } from '@sonimate/solid';
import { createMemo, createSignal, For } from 'solid-js';

const messages = [
  { id: 'lunch', text: 'Lunch on Friday?' },
  { id: 'deploy', text: 'Deploy finished' },
  { id: 'review', text: 'Review requested' },
];

export function SwipeList() {
  const [gone, setGone] = createSignal<readonly string[]>([]);
  const visible = createMemo(() => messages.filter((message) => !gone().includes(message.id)));

  return (
    <div class="swipe-list">
      <ul data-testid="swipe-list">
        <For each={visible()}>
          {(message) => (
            <li
              ref={intent('swipe', { onSwipe: () => setGone((all) => [...all, message.id]) })}
              class="swipe-card"
            >
              {message.text}
            </li>
          )}
        </For>
      </ul>
      <button
        type="button"
        data-testid="swipe-undo"
        disabled={gone().length === 0}
        onClick={() => setGone((all) => all.slice(0, -1))}
      >
        Undo
      </button>
    </div>
  );
}
