<script lang="ts">
import { morph } from 'sonimate/layout';
import { tick } from 'svelte';

const tiles = ['Photos', 'Music', 'Notes', 'Maps', 'Mail', 'Files'];
let layout: 'grid' | 'list' = $state('grid');
let board: HTMLElement | undefined = $state();

function toggle() {
  const items = [...(board?.children ?? [])].filter((child) => child instanceof HTMLElement);
  void morph(items, async () => {
    layout = layout === 'grid' ? 'list' : 'grid';
    await tick();
  });
}
</script>

<div class="morph-demo">
  <button type="button" class="button" data-testid="morph-toggle" onclick={toggle}>
    Show as {layout === 'grid' ? 'list' : 'grid'}
  </button>
  <ul bind:this={board} class={['morph-board', layout]} data-testid="morph-board" data-layout={layout}>
    {#each tiles as tile (tile)}
      <li>{tile}</li>
    {/each}
  </ul>
</div>
