<script lang="ts">
import type { EnterEffect, ExitEffect } from 'sonimate/effects';
import { enter, exit, type PresenceParams } from '../src/transitions.ts';

let {
  initiallyShown = true,
  enterParams = { values: {} },
  exitParams,
}: {
  initiallyShown?: boolean;
  enterParams?: PresenceParams<EnterEffect>;
  exitParams: PresenceParams<ExitEffect>;
} = $props();

let shown = $state(initiallyShown);

export function setShown(value: boolean) {
  shown = value;
}
</script>

{#if shown}
  <div class="card" in:enter={enterParams} out:exit={exitParams}>Card</div>
{/if}
