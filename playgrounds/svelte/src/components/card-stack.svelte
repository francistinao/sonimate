<script lang="ts">
import { intent } from '@sonimate/svelte';
import { morph } from 'sonimate/layout';
import { tick } from 'svelte';

const names = ['Aurora', 'Basalt', 'Cirrus', 'Dune'];
const step = 10;
let cards = $state([...names]);
let stack: HTMLElement | undefined = $state();

function dismissTop() {
  const rest = [...(stack?.children ?? [])]
    .slice(1)
    .filter((child) => child instanceof HTMLElement);
  void morph(
    rest,
    async () => {
      cards = cards.slice(1);
      await tick();
    },
    { sound: false },
  );
}
</script>

<div class="card-stack">
  <div bind:this={stack} class="stack">
    {#each cards as name, index (name)}
      <div
        {@attach intent('swipe', {
          directions: index === 0 ? ['left', 'right'] : [],
          onSwipe: dismissTop,
        })}
        class="stack-card"
        data-testid="stack-card"
        style:top="{index * step}px"
        style:left="{index * step}px"
        style:right="{index * step}px"
        style:z-index={cards.length - index}
      >
        {name}
      </div>
    {/each}
  </div>
  <button type="button" data-testid="stack-reset" onclick={() => (cards = [...names])}>Reset</button>
</div>
