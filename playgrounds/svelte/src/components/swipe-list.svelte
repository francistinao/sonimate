<script lang="ts">
import { intent } from '@sonimate/svelte';

const messages = [
  { id: 'lunch', text: 'Lunch on Friday?' },
  { id: 'deploy', text: 'Deploy finished' },
  { id: 'review', text: 'Review requested' },
];
let gone: readonly string[] = $state([]);
const visible = $derived(messages.filter((message) => !gone.includes(message.id)));

const dismiss = (id: string) => {
  gone = [...gone, id];
};
const undo = () => {
  gone = gone.slice(0, -1);
};
</script>

<div class="swipe-list">
  <ul data-testid="swipe-list">
    {#each visible as message (message.id)}
      <li {@attach intent('swipe', { onSwipe: () => dismiss(message.id) })} class="swipe-card">
        {message.text}
      </li>
    {/each}
  </ul>
  <button type="button" data-testid="swipe-undo" disabled={gone.length === 0} onclick={undo}>Undo</button>
</div>
