import { configureAudio, type PageStyle, viewTransition } from 'sonimate';
import { init } from 'sonimate/auto';
import { type Effect, effects, fadeIn, runEffect } from 'sonimate/effects';
import { type IntentControls, type RefreshDetail, swipe } from 'sonimate/intents';
import { morph } from 'sonimate/layout';
import './styles.css';

init();

const gallery = document.querySelector<HTMLElement>('[data-testid="gallery"]');
const engine = configureAudio();
const showVoices = () => {
  gallery?.setAttribute('data-active-voices', String(engine.activeVoices));
  requestAnimationFrame(showVoices);
};
showVoices();

const toggle = document.querySelector('[data-testid="toggle-switch"]');
toggle?.addEventListener('click', () => {
  toggle.setAttribute('aria-checked', String(toggle.getAttribute('aria-checked') !== 'true'));
});

const sheet = document.querySelector<HTMLDialogElement>('[data-testid="sheet"]');
document
  .querySelector('[data-testid="sheet-trigger"]')
  ?.addEventListener('click', () => sheet?.showModal());

document.querySelector('[data-testid="add-button"]')?.addEventListener('click', () => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button';
  button.textContent = 'Pressable';
  button.dataset.sonimate = 'press';
  button.dataset.testid = 'added-press';
  document.querySelector('[data-testid="added"]')?.append(button);
});

const byTestId = <E extends HTMLElement>(id: string) =>
  document.querySelector<E>(`[data-testid="${id}"]`);

const swipeList = byTestId('swipe-list');
const swipeUndo = byTestId<HTMLButtonElement>('swipe-undo');
const swiped: { card: Element; before: Element | null }[] = [];
swipeList?.addEventListener('sonimate:swipe', (event) => {
  if (!(event.target instanceof Element)) return;
  swiped.push({ card: event.target, before: event.target.nextElementSibling });
  event.target.remove();
  if (swipeUndo) swipeUndo.disabled = false;
});
swipeUndo?.addEventListener('click', () => {
  const last = swiped.pop();
  if (last) swipeList?.insertBefore(last.card, last.before);
  swipeUndo.disabled = swiped.length === 0;
});

const deleteSlot = byTestId('delete-slot');
const deleteRestore = byTestId('delete-restore');
const deleteRow = byTestId('delete-row');
const removeRow = () => {
  deleteRow?.remove();
  if (deleteRestore) deleteRestore.hidden = false;
};
deleteRow?.addEventListener('sonimate:swipe', removeRow);
byTestId('delete-action')?.addEventListener('click', removeRow);
deleteRestore?.addEventListener('click', () => {
  if (deleteRow) deleteSlot?.append(deleteRow);
  deleteRestore.hidden = true;
});

const stamp = byTestId('refreshed-at');
byTestId('pull-panel')?.addEventListener('sonimate:refresh', (event) => {
  if (!(event instanceof CustomEvent)) return;
  const detail: RefreshDetail = event.detail;
  detail.waitUntil(
    new Promise<void>((resolve) => setTimeout(resolve, 800)).then(() => {
      if (stamp) stamp.textContent = `Refreshed at ${new Date().toLocaleTimeString()}`;
    }),
  );
});

const stack = byTestId('stack');
const stackNames = ['Aurora', 'Basalt', 'Cirrus', 'Dune'];
const stackStep = 10;
let topSwipe: IntentControls | null = null;

function layoutStack() {
  const cards = [...(stack?.children ?? [])].filter((card) => card instanceof HTMLElement);
  cards.forEach((card, index) => {
    Object.assign(card.style, {
      top: `${index * stackStep}px`,
      left: `${index * stackStep}px`,
      right: `${index * stackStep}px`,
      zIndex: String(cards.length - index),
    });
  });
  topSwipe?.dispose();
  const [top] = cards;
  topSwipe = top ? swipe(top, { onSwipe: dismissTop }) : null;
}

function dismissTop() {
  const [top, ...rest] = [...(stack?.children ?? [])].filter((card) => card instanceof HTMLElement);
  morph(
    rest,
    () => {
      top?.remove();
      layoutStack();
    },
    { sound: false },
  );
}

function resetStack() {
  stack?.replaceChildren(
    ...stackNames.map((name) => {
      const card = document.createElement('div');
      card.className = 'stack-card';
      card.dataset.testid = 'stack-card';
      card.textContent = name;
      return card;
    }),
  );
  layoutStack();
}
resetStack();
byTestId('stack-reset')?.addEventListener('click', resetStack);

const board = byTestId('morph-board');
const morphToggle = byTestId('morph-toggle');
morphToggle?.addEventListener('click', () => {
  if (!board) return;
  morph(
    [...board.children].filter((tile) => tile instanceof HTMLElement),
    () => {
      const layout = board.dataset.layout === 'grid' ? 'list' : 'grid';
      board.dataset.layout = layout;
      board.classList.toggle('grid', layout === 'grid');
      board.classList.toggle('list', layout === 'list');
      morphToggle.textContent = `Show as ${layout === 'grid' ? 'list' : 'grid'}`;
    },
  );
});

const pageNames = ['Overview', 'Activity', 'Settings'];
const pageStyles: readonly PageStyle[] = ['crossfade', 'push', 'pop', 'zoom', 'cover', 'reveal'];
const routeStyle = byTestId<HTMLSelectElement>('route-style');
const routeTitle = byTestId('route-page')?.querySelector('h3');
let pageIndex = 0;
byTestId('route-next')?.addEventListener('click', (event) => {
  const style = pageStyles.find((name) => name === routeStyle?.value) ?? 'crossfade';
  const from = event.currentTarget instanceof Element ? event.currentTarget : undefined;
  void viewTransition(
    () => {
      pageIndex = (pageIndex + 1) % pageNames.length;
      if (routeTitle) routeTitle.textContent = pageNames[pageIndex] ?? '';
    },
    { style, ...(from ? { from } : {}) },
  );
});

const effectGallery = byTestId('effect-gallery');
const effectGroups = [
  ['enter', 'Enter'],
  ['exit', 'Exit'],
  ['attention', 'Attention'],
] as const;
const comeBackMs = 700;

for (const [kind, title] of effectGroups) {
  const group = document.createElement('div');
  group.className = 'effect-group';
  const heading = document.createElement('h3');
  heading.textContent = title;
  const wrap = document.createElement('div');
  wrap.className = 'effect-stage-wrap';
  const stage = document.createElement('div');
  stage.className = 'effect-stage';
  stage.dataset.testid = `effect-stage-${kind}`;
  stage.textContent = title;
  wrap.append(stage);
  const grid = document.createElement('div');
  grid.className = 'cue-grid';
  let timer = 0;
  for (const effect of Object.values(effects).filter((entry) => entry.kind === kind)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip';
    button.dataset.testid = `effect-${effect.name}`;
    button.textContent = effect.name;
    button.addEventListener('click', () => runGalleryEffect(stage, effect));
    grid.append(button);
  }
  function runGalleryEffect(target: HTMLElement, effect: Effect) {
    clearTimeout(timer);
    const done = runEffect(target, effect).finished;
    if (effect.kind !== 'exit') return;
    void done.then(() => {
      timer = window.setTimeout(() => {
        for (const key of Object.keys(effect.values)) target.style.removeProperty(key);
        runEffect(target, fadeIn, { sound: false });
      }, comeBackMs);
    });
  }
  group.append(heading, wrap, grid);
  effectGallery?.append(group);
}
