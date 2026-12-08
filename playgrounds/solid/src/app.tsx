import { intent, Presence } from '@sonimate/solid';
import { createEffect, createSignal, For, flush, onCleanup } from 'solid-js';
import { configureAudio, type PageStyle, play, viewTransition } from 'sonimate';
import { pulse } from 'sonimate/effects';
import { CardStack } from './components/card-stack.tsx';
import { EffectGallery } from './components/effect-gallery.tsx';
import { MorphDemo } from './components/morph-demo.tsx';
import { PullPanel } from './components/pull-panel.tsx';
import { SwipeDeleteRow } from './components/swipe-delete-row.tsx';
import { SwipeList } from './components/swipe-list.tsx';
import { glyphs } from './glyphs.ts';

const cards = ['Inbox', 'Drafts', 'Sent', 'Archive', 'Trash'];
const pages = ['Overview', 'Activity', 'Settings'];
const pageStyles: readonly PageStyle[] = ['crossfade', 'push', 'pop', 'zoom', 'cover', 'reveal'];

export function App() {
  let gallery: HTMLElement | undefined;
  const sheet = intent('open');
  const toast = intent('notify');
  const [checked, setChecked] = createSignal(false);
  const [soundOn, setSoundOn] = createSignal(true);
  const [tasks, setTasks] = createSignal(['Write the brief', 'Review the draft']);
  const [page, setPage] = createSignal(0);
  const [pageStyle, setPageStyle] = createSignal<PageStyle>('crossfade');
  let taskCount = 1;
  let toastTimer = 0;

  createEffect(soundOn, (on) => {
    configureAudio({ muted: !on });
  });

  const engine = configureAudio();
  let frame = 0;
  const update = () => {
    gallery?.setAttribute('data-active-voices', String(engine.activeVoices));
    frame = requestAnimationFrame(update);
  };
  frame = requestAnimationFrame(update);

  onCleanup(() => {
    cancelAnimationFrame(frame);
    clearTimeout(toastTimer);
  });

  const addTask = () => {
    setTasks((all) => [...all, `New task ${taskCount}`]);
    taskCount += 1;
    play('tick');
  };

  const removeTask = (task: string) => {
    setTasks((all) => all.filter((entry) => entry !== task));
    play('close');
  };

  const nextPage = (event: MouseEvent) => {
    const from = event.currentTarget instanceof Element ? event.currentTarget : undefined;
    void viewTransition(
      () => {
        setPage((current) => (current + 1) % pages.length);
        flush();
      },
      { style: pageStyle(), ...(from ? { from } : {}) },
    );
  };

  const showToast = () => {
    void toast.show();
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => void toast.hide(), 3000);
  };

  return (
    <main
      ref={(element) => (gallery = element)}
      class="gallery"
      data-testid="gallery"
      data-active-voices="0"
    >
      <h1>Sonimate Solid playground</h1>
      <div class="sound-controls">
        <button
          type="button"
          role="switch"
          class="switch"
          aria-label="Sound"
          data-testid="sound-switch"
          aria-checked={String(soundOn())}
          onClick={() => setSoundOn((on) => !on)}
        >
          <span class="switch-thumb" style={{ translate: soundOn() ? '20px' : '0px' }} />
        </button>
      </div>
      <section>
        <h2>Press</h2>
        <button ref={intent('press')} type="button" class="button" data-testid="press-button">
          Save changes
        </button>
      </section>
      <section>
        <h2>Icons</h2>
        <div class="icon-row">
          <For each={glyphs}>
            {(glyph) => (
              <button
                ref={intent('icon', { choreography: glyph.choreography })}
                type="button"
                class="icon-button"
                aria-label={glyph.label}
                data-testid={`icon-${glyph.label}`}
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
                  <For each={Object.entries(glyph.parts)}>
                    {([part, paths]) => (
                      <g data-part={part}>
                        <For each={paths}>{(path) => <path d={path} />}</For>
                      </g>
                    )}
                  </For>
                </svg>
              </button>
            )}
          </For>
        </div>
      </section>
      <section>
        <h2>Toggle</h2>
        <button
          ref={intent('toggle')}
          type="button"
          role="switch"
          class="switch"
          aria-label="Notifications"
          data-testid="toggle-switch"
          aria-checked={String(checked())}
          onClick={() => setChecked((on) => !on)}
        >
          <span class="switch-thumb" data-part="thumb" data-testid="toggle-thumb" />
        </button>
      </section>
      <section>
        <h2>Drag</h2>
        <div class="slider" data-testid="slider">
          <div
            ref={intent('drag', {
              axis: 'x',
              bounds: { left: 0, right: 240 },
              snap: { x: [0, 80, 160, 240] },
            })}
            class="slider-knob"
            data-testid="slider-knob"
          />
        </div>
      </section>
      <section>
        <h2>Sheet</h2>
        <button
          type="button"
          class="button"
          data-testid="sheet-trigger"
          onClick={() => sheet.show()}
        >
          Open sheet
        </button>
        <dialog ref={sheet} class="sheet" data-testid="sheet">
          <h3>Share</h3>
          <p>Anyone with the link can view this file.</p>
          <button
            type="button"
            class="button"
            data-testid="sheet-close"
            onClick={() => sheet.hide()}
          >
            Done
          </button>
        </dialog>
      </section>
      <section>
        <h2>List</h2>
        <ul ref={intent('enter')} class="cards" data-testid="card-list">
          <For each={cards}>{(card) => <li class="card">{card}</li>}</For>
        </ul>
      </section>
      <section>
        <h2>Tasks</h2>
        <div class="tasks">
          <button type="button" class="button" data-testid="task-add" onClick={addTask}>
            Add task
          </button>
          <ul class="cards" data-testid="task-list">
            <Presence
              enter={{ opacity: 0, scale: 0.96 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition="snappy"
            >
              <For each={tasks()}>
                {(task) => (
                  <li class="card task" data-testid="task">
                    <span>{task}</span>
                    <button
                      type="button"
                      class="task-remove"
                      aria-label={`Remove ${task}`}
                      data-testid="task-remove"
                      onClick={() => removeTask(task)}
                    >
                      ×
                    </button>
                  </li>
                )}
              </For>
            </Presence>
          </ul>
        </div>
      </section>
      <section>
        <h2>Pages</h2>
        <div class="route">
          <label>
            Page style
            <select
              data-testid="route-style"
              value={pageStyle()}
              onChange={(event) => setPageStyle(event.currentTarget.value as PageStyle)}
            >
              <For each={pageStyles}>{(name) => <option value={name}>{name}</option>}</For>
            </select>
          </label>
          <button type="button" class="button" data-testid="route-next" onClick={nextPage}>
            Next page
          </button>
          <article class="route-page" data-testid="route-page">
            <h3>{pages[page()]}</h3>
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
          ref={intent('effect', { effect: pulse })}
          type="button"
          class="button"
          data-testid="effect-button"
        >
          Pulse
        </button>
      </section>
      <section>
        <h2>Toast</h2>
        <button type="button" class="button" data-testid="toast-trigger" onClick={showToast}>
          Show toast
        </button>
        <output ref={toast} class="toast" data-testid="toast" hidden>
          Saved
        </output>
      </section>
    </main>
  );
}
