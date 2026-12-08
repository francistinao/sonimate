<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
import { ref } from 'vue';

const refreshMs = 800;
const rows = ['Design sync', 'Standup notes', 'Release checklist', 'Retro'];
const refreshedAt = ref<string | null>(null);

const refresh = () =>
  new Promise<void>((resolve) => setTimeout(resolve, refreshMs)).then(() => {
    refreshedAt.value = new Date().toLocaleTimeString();
  });
</script>

<template>
  <div v-sonimate="{ intent: 'pull', onRefresh: refresh }" class="pull-panel" data-testid="pull-panel">
    <ul>
      <li data-testid="refreshed-at">
        {{ refreshedAt ? `Refreshed at ${refreshedAt}` : 'Not refreshed yet' }}
      </li>
      <li v-for="row in rows" :key="row">{{ row }}</li>
    </ul>
  </div>
</template>
