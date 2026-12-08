<script setup lang="ts">
import { morph } from 'sonimate/layout';
import { nextTick, ref } from 'vue';

const tiles = ['Photos', 'Music', 'Notes', 'Maps', 'Mail', 'Files'];
const layout = ref<'grid' | 'list'>('grid');
const board = ref<HTMLElement | null>(null);

function toggle() {
  const items = [...(board.value?.children ?? [])].filter((child) => child instanceof HTMLElement);
  void morph(items, async () => {
    layout.value = layout.value === 'grid' ? 'list' : 'grid';
    await nextTick();
  });
}
</script>

<template>
  <div class="morph-demo">
    <button type="button" class="button" data-testid="morph-toggle" @click="toggle">
      Show as {{ layout === 'grid' ? 'list' : 'grid' }}
    </button>
    <ul ref="board" :class="['morph-board', layout]" data-testid="morph-board" :data-layout="layout">
      <li v-for="tile in tiles" :key="tile">{{ tile }}</li>
    </ul>
  </div>
</template>
