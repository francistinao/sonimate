<script lang="ts">
import { intent } from '@sonimate/svelte';

let deleted = $state(false);
const remove = () => {
  deleted = true;
};
</script>

{#if deleted}
  <button type="button" data-testid="delete-restore" onclick={() => (deleted = false)}>Restore</button>
{:else}
  <div class="delete-row" data-testid="delete-row">
    <button type="button" class="delete-action" data-testid="delete-action" onclick={remove}>
      Delete
    </button>
    <div
      {@attach intent('swipe', { directions: ['left'], reveal: 72, onSwipe: remove })}
      class="delete-row-face"
      data-testid="delete-row-face"
    >
      Weekly report.pdf
    </div>
  </div>
{/if}
