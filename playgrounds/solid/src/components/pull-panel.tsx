import { intent } from '@sonimate/solid';
import { createSignal, For } from 'solid-js';

const refreshMs = 800;
const rows = ['Design sync', 'Standup notes', 'Release checklist', 'Retro'];

export function PullPanel() {
  const [refreshedAt, setRefreshedAt] = createSignal<string | null>(null);
  const refresh = () =>
    new Promise<void>((resolve) => setTimeout(resolve, refreshMs)).then(() => {
      setRefreshedAt(new Date().toLocaleTimeString());
    });

  return (
    <div ref={intent('pull', { onRefresh: refresh })} class="pull-panel" data-testid="pull-panel">
      <ul>
        <li data-testid="refreshed-at">
          {refreshedAt() ? `Refreshed at ${refreshedAt()}` : 'Not refreshed yet'}
        </li>
        <For each={rows}>{(row) => <li>{row}</li>}</For>
      </ul>
    </div>
  );
}
