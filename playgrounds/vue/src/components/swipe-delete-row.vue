<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
import { ref } from 'vue';

const deleted = ref(false);
const remove = () => {
  deleted.value = true;
};
</script>

<template>
  <button v-if="deleted" type="button" data-testid="delete-restore" @click="deleted = false">
    Restore
  </button>
  <div v-else class="delete-row" data-testid="delete-row">
    <button type="button" class="delete-action" data-testid="delete-action" @click="remove">
      Delete
    </button>
    <div
      v-sonimate="{ intent: 'swipe', directions: ['left'], reveal: 72, onSwipe: remove }"
      class="delete-row-face"
      data-testid="delete-row-face"
    >
      Weekly report.pdf
    </div>
  </div>
</template>
