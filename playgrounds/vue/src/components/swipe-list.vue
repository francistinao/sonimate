<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
import { computed, ref } from 'vue';

const messages = [
  { id: 'lunch', text: 'Lunch on Friday?' },
  { id: 'deploy', text: 'Deploy finished' },
  { id: 'review', text: 'Review requested' },
];
const gone = ref<readonly string[]>([]);
const visible = computed(() => messages.filter((message) => !gone.value.includes(message.id)));

const dismiss = (id: string) => {
  gone.value = [...gone.value, id];
};
const undo = () => {
  gone.value = gone.value.slice(0, -1);
};
</script>

<template>
  <div class="swipe-list">
    <ul data-testid="swipe-list">
      <li
        v-for="message in visible"
        :key="message.id"
        v-sonimate="{ intent: 'swipe', onSwipe: () => dismiss(message.id) }"
        class="swipe-card"
      >
        {{ message.text }}
      </li>
    </ul>
    <button type="button" data-testid="swipe-undo" :disabled="gone.length === 0" @click="undo">
      Undo
    </button>
  </div>
</template>
