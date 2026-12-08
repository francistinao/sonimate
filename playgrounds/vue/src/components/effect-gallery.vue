<script setup lang="ts">
import { type Effect, effects, fadeIn, runEffect } from 'sonimate/effects';
import { onUnmounted } from 'vue';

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

function keepStage(kind: Kind, element: unknown) {
  if (element instanceof HTMLElement) stages.set(kind, element);
}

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

onUnmounted(() => {
  for (const timer of timers.values()) clearTimeout(timer);
});
</script>

<template>
  <div class="effect-gallery" data-testid="effect-gallery">
    <div v-for="group in groups" :key="group.kind" class="effect-group">
      <h3>{{ group.title }}</h3>
      <div class="effect-stage-wrap">
        <div
          :ref="(element) => keepStage(group.kind, element)"
          class="effect-stage"
          :data-testid="`effect-stage-${group.kind}`"
        >
          {{ group.title }}
        </div>
      </div>
      <div class="cue-grid">
        <button
          v-for="effect in group.list"
          :key="effect.name"
          type="button"
          class="chip"
          :data-testid="`effect-${effect.name}`"
          @click="run(group.kind, effect)"
        >
          {{ effect.name }}
        </button>
      </div>
    </div>
  </div>
</template>
