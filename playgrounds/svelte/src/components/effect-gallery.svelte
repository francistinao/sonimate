<script lang="ts">
import { type Effect, effects, fadeIn, runEffect } from 'sonimate/effects';
import { onDestroy } from 'svelte';

type Kind = Effect['kind'];

const groups: readonly { kind: Kind; title: string; list: readonly Effect[] }[] = (
  [
    ['enter', 'Enter'],
    ['exit', 'Exit'],
    ['attention', 'Attention'],
  ] as const
).map(([kind, title]) => ({
  kind,
  title,
  list: Object.values(effects).filter((effect) => effect.kind === kind),
}));

const comeBackMs = 700;
const stages = new Map<Kind, HTMLElement>();
const timers = new Map<Kind, number>();

const keepStage = (kind: Kind) => (element: HTMLElement) => {
  stages.set(kind, element);
};

function run(kind: Kind, effect: Effect) {
  const stage = stages.get(kind);
  if (!stage) return;
  clearTimeout(timers.get(kind));
  const done = runEffect(stage, effect).finished;
  if (effect.kind !== 'exit') return;
  void done.then(() => {
    timers.set(
      kind,
      window.setTimeout(() => {
        for (const key of Object.keys(effect.values)) stage.style.removeProperty(key);
        runEffect(stage, fadeIn, { sound: false });
      }, comeBackMs),
    );
  });
}

onDestroy(() => {
  for (const timer of timers.values()) clearTimeout(timer);
});
</script>

<div class="effect-gallery" data-testid="effect-gallery">
  {#each groups as group (group.kind)}
    <div class="effect-group">
      <h3>{group.title}</h3>
      <div class="effect-stage-wrap">
        <div {@attach keepStage(group.kind)} class="effect-stage" data-testid="effect-stage-{group.kind}">
          {group.title}
        </div>
      </div>
      <div class="cue-grid">
        {#each group.list as effect (effect.name)}
          <button
            type="button"
            class="chip"
            data-testid="effect-{effect.name}"
            onclick={() => run(group.kind, effect)}
          >
            {effect.name}
          </button>
        {/each}
      </div>
    </div>
  {/each}
</div>
