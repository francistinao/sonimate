<script setup lang="ts">
import { presenceHooks, useIntent, vSonimate } from '@sonimate/vue';
import { configureAudio, type PageStyle, play, viewTransition } from 'sonimate';
import { pulse } from 'sonimate/effects';
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import CardStack from './components/card-stack.vue';
import EffectGallery from './components/effect-gallery.vue';
import MorphDemo from './components/morph-demo.vue';
import PullPanel from './components/pull-panel.vue';
import SwipeDeleteRow from './components/swipe-delete-row.vue';
import SwipeList from './components/swipe-list.vue';
import { glyphs } from './glyphs.ts';

const gallery = ref<HTMLElement | null>(null);
const sheetElement = ref<HTMLDialogElement | null>(null);
const toastElement = ref<HTMLOutputElement | null>(null);
const sheet = useIntent(sheetElement, 'open');
const toast = useIntent(toastElement, 'notify');
const checked = ref(false);
const soundOn = ref(true);
const cards = ['Inbox', 'Drafts', 'Sent', 'Archive', 'Trash'];
const tasks = ref(['Write the brief', 'Review the draft']);
const taskHooks = presenceHooks({
  enter: { opacity: 0, scale: 0.96 },
  exit: { opacity: 0, scale: 0.96 },
  transition: 'snappy',
});
const pages = ['Overview', 'Activity', 'Settings'];
const page = ref(0);
const pageStyles: readonly PageStyle[] = ['crossfade', 'push', 'pop', 'zoom', 'cover', 'reveal'];
const pageStyle = ref<PageStyle>('crossfade');
let taskCount = 1;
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

function addTask() {
  tasks.value = [...tasks.value, `New task ${taskCount}`];
  taskCount += 1;
  play('tick');
}

function removeTask(task: string) {
  tasks.value = tasks.value.filter((entry) => entry !== task);
  play('close');
}

function nextPage(event: MouseEvent) {
  const from = event.currentTarget instanceof Element ? event.currentTarget : undefined;
  void viewTransition(
    async () => {
      page.value = (page.value + 1) % pages.length;
      await nextTick();
    },
    { style: pageStyle.value, ...(from ? { from } : {}) },
  );
}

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
      <h2>Icons</h2>
      <div class="icon-row">
        <button
          v-for="glyph in glyphs"
          :key="glyph.label"
          v-sonimate="{ intent: 'icon', choreography: glyph.choreography }"
          type="button"
          class="icon-button"
          :aria-label="glyph.label"
          :data-testid="`icon-${glyph.label}`"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <g v-for="(paths, part) in glyph.parts" :key="part" :data-part="part">
              <path v-for="path in paths" :key="path" :d="path" />
            </g>
          </svg>
        </button>
      </div>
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
      <h2>List</h2>
      <ul v-sonimate="'enter'" class="cards" data-testid="card-list">
        <li v-for="card in cards" :key="card" class="card">{{ card }}</li>
      </ul>
    </section>
    <section>
      <h2>Tasks</h2>
      <div class="tasks">
        <button type="button" class="button" data-testid="task-add" @click="addTask">Add task</button>
        <TransitionGroup tag="ul" class="cards" data-testid="task-list" :css="false" v-bind="taskHooks">
          <li v-for="task in tasks" :key="task" class="card task" data-testid="task">
            <span>{{ task }}</span>
            <button
              type="button"
              class="task-remove"
              :aria-label="`Remove ${task}`"
              data-testid="task-remove"
              @click="removeTask(task)"
            >
              ×
            </button>
          </li>
        </TransitionGroup>
      </div>
    </section>
    <section>
      <h2>Pages</h2>
      <div class="route">
        <label>
          Page style
          <select v-model="pageStyle" data-testid="route-style">
            <option v-for="name in pageStyles" :key="name" :value="name">{{ name }}</option>
          </select>
        </label>
        <button type="button" class="button" data-testid="route-next" @click="nextPage">Next page</button>
        <article class="route-page" data-testid="route-page">
          <h3>{{ pages[page] }}</h3>
        </article>
      </div>
    </section>
    <section>
      <h2>Swipe</h2>
      <SwipeList />
    </section>
    <section>
      <h2>Swipe to delete</h2>
      <SwipeDeleteRow />
    </section>
    <section>
      <h2>Card stack</h2>
      <CardStack />
    </section>
    <section>
      <h2>Morph</h2>
      <MorphDemo />
    </section>
    <section>
      <h2>Pull to refresh</h2>
      <PullPanel />
    </section>
    <section>
      <h2>Effect gallery</h2>
      <EffectGallery />
    </section>
    <section>
      <h2>Effects</h2>
      <button
        v-sonimate="{ intent: 'effect', effect: pulse }"
        type="button"
        class="button"
        data-testid="effect-button"
      >
        Pulse
      </button>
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
