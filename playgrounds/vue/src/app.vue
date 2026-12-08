<script setup lang="ts">
import { useIntent, vSonimate } from '@sonimate/vue';
import { configureAudio } from 'sonimate';
import { onMounted, onUnmounted, ref, watch } from 'vue';

const gallery = ref<HTMLElement | null>(null);
const sheetElement = ref<HTMLDialogElement | null>(null);
const toastElement = ref<HTMLOutputElement | null>(null);
const sheet = useIntent(sheetElement, 'open');
const toast = useIntent(toastElement, 'notify');
const checked = ref(false);
const soundOn = ref(true);
let frame = 0;
let toastTimer = 0;

watch(soundOn, (on) => configureAudio({ muted: !on }));

onMounted(() => {
  const engine = configureAudio();
  const update = () => {
    gallery.value?.setAttribute('data-active-voices', String(engine.activeVoices));
    frame = requestAnimationFrame(update);
  };
  update();
});

onUnmounted(() => {
  cancelAnimationFrame(frame);
  clearTimeout(toastTimer);
});

function showToast() {
  void toast.show();
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => void toast.hide(), 3000);
}
</script>

<template>
  <main ref="gallery" class="gallery" data-testid="gallery" data-active-voices="0">
    <h1>Sonimate Vue playground</h1>
    <div class="sound-controls">
      <button
        type="button"
        role="switch"
        class="switch"
        aria-label="Sound"
        data-testid="sound-switch"
        :aria-checked="soundOn"
        @click="soundOn = !soundOn"
      >
        <span class="switch-thumb" :style="{ translate: soundOn ? '20px' : '0px' }" />
      </button>
    </div>
    <section>
      <h2>Press</h2>
      <button v-sonimate="'press'" type="button" class="button" data-testid="press-button">
        Save changes
      </button>
    </section>
    <section>
      <h2>Toggle</h2>
      <button
        v-sonimate="'toggle'"
        type="button"
        role="switch"
        class="switch"
        aria-label="Notifications"
        data-testid="toggle-switch"
        :aria-checked="checked"
        @click="checked = !checked"
      >
        <span class="switch-thumb" data-part="thumb" data-testid="toggle-thumb" />
      </button>
    </section>
    <section>
      <h2>Drag</h2>
      <div class="slider" data-testid="slider">
        <div
          v-sonimate="{ intent: 'drag', axis: 'x', bounds: { left: 0, right: 240 }, snap: { x: [0, 80, 160, 240] } }"
          class="slider-knob"
          data-testid="slider-knob"
        />
      </div>
    </section>
    <section>
      <h2>Sheet</h2>
      <button type="button" class="button" data-testid="sheet-trigger" @click="sheet.show()">
        Open sheet
      </button>
      <dialog ref="sheetElement" class="sheet" data-testid="sheet">
        <h3>Share</h3>
        <p>Anyone with the link can view this file.</p>
        <button type="button" class="button" data-testid="sheet-close" @click="sheet.hide()">
          Done
        </button>
      </dialog>
    </section>
    <section>
      <h2>Toast</h2>
      <button type="button" class="button" data-testid="toast-trigger" @click="showToast">
        Show toast
      </button>
      <output ref="toastElement" class="toast" data-testid="toast" hidden>Saved</output>
    </section>
  </main>
</template>
