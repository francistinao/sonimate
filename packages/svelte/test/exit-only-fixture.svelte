<script lang="ts">
import type { ExitEffect } from 'sonimate/effects';
import { exit, type PresenceParams } from '../src/transitions.ts';

let { exitParams }: { exitParams: PresenceParams<ExitEffect> } = $props();

let shown = $state(true);

export function setShown(value: boolean) {
  shown = value;
}
</script>

{#if shown}
  <div class="card" out:exit={exitParams}>Card</div>
{/if}
