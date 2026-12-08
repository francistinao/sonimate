<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
import { morph } from 'sonimate/layout';
import { nextTick, ref } from 'vue';

const names = ['Aurora', 'Basalt', 'Cirrus', 'Dune'];
const step = 10;
const cards = ref([...names]);
const stack = ref<HTMLElement | null>(null);

function dismissTop() {
  const rest = [...(stack.value?.children ?? [])]
    .slice(1)
    .filter((child) => child instanceof HTMLElement);
  void morph(
    rest,
    async () => {
      cards.value = cards.value.slice(1);
      await nextTick();
    },
    { sound: false },
  );
}
</script>

<template>
  <div class="card-stack">
    <div ref="stack" class="stack">
      <div
        v-for="(name, index) in cards"
        :key="name"
        v-sonimate="{
          intent: 'swipe',
          directions: index === 0 ? ['left', 'right'] : [],
          onSwipe: dismissTop,
        }"
        class="stack-card"
        data-testid="stack-card"
        :style="{
          top: `${index * step}px`,
          left: `${index * step}px`,
          right: `${index * step}px`,
          zIndex: cards.length - index,
        }"
      >
        {{ name }}
      </div>
    </div>
    <button type="button" data-testid="stack-reset" @click="cards = [...names]">Reset</button>
  </div>
</template>
