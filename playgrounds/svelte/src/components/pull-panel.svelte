<script lang="ts">
import { intent } from '@sonimate/svelte';

const refreshMs = 800;
const rows = ['Design sync', 'Standup notes', 'Release checklist', 'Retro'];
let refreshedAt: string | null = $state(null);

const refresh = () =>
  new Promise<void>((resolve) => setTimeout(resolve, refreshMs)).then(() => {
    refreshedAt = new Date().toLocaleTimeString();
  });
</script>

<div {@attach intent('pull', { onRefresh: refresh })} class="pull-panel" data-testid="pull-panel">
  <ul>
    <li data-testid="refreshed-at">
      {refreshedAt ? `Refreshed at ${refreshedAt}` : 'Not refreshed yet'}
    </li>
    {#each rows as row (row)}
      <li>{row}</li>
    {/each}
  </ul>
</div>
