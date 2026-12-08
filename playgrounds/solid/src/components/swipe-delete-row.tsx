import { intent } from '@sonimate/solid';
import { createSignal, Show } from 'solid-js';

export function SwipeDeleteRow() {
  const [deleted, setDeleted] = createSignal(false);
  const remove = () => setDeleted(true);

  return (
    <Show
      when={!deleted()}
      fallback={
        <button type="button" data-testid="delete-restore" onClick={() => setDeleted(false)}>
          Restore
        </button>
      }
    >
      <div class="delete-row" data-testid="delete-row">
        <button type="button" class="delete-action" data-testid="delete-action" onClick={remove}>
          Delete
        </button>
        <div
          ref={intent('swipe', { directions: ['left'], reveal: 72, onSwipe: remove })}
          class="delete-row-face"
          data-testid="delete-row-face"
        >
          Weekly report.pdf
        </div>
      </div>
    </Show>
  );
}
