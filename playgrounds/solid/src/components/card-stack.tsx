import { intent } from '@sonimate/solid';
import { createSignal, For, flush, Show } from 'solid-js';
import { morph } from 'sonimate/layout';

const names = ['Aurora', 'Basalt', 'Cirrus', 'Dune'];
const step = 10;

export function CardStack() {
  const [cards, setCards] = createSignal([...names]);
  let stack: HTMLDivElement | undefined;

  const dismissTop = () => {
    const rest = [...(stack?.children ?? [])]
      .slice(1)
      .filter((child) => child instanceof HTMLElement);
    void morph(
      rest,
      async () => {
        setCards((all) => all.slice(1));
        flush();
      },
      { sound: false },
    );
  };

  const placement = (index: number) => ({
    top: `${index * step}px`,
    left: `${index * step}px`,
    right: `${index * step}px`,
    'z-index': String(cards().length - index),
  });

  return (
    <div class="card-stack">
      <div ref={(element) => (stack = element)} class="stack">
        <For each={cards()}>
          {(name, index) => (
            <Show
              when={index() === 0}
              fallback={
                <div class="stack-card" data-testid="stack-card" style={placement(index())}>
                  {name}
                </div>
              }
            >
              <div
                ref={intent('swipe', { directions: ['left', 'right'], onSwipe: dismissTop })}
                class="stack-card"
                data-testid="stack-card"
                style={placement(index())}
              >
                {name}
              </div>
            </Show>
          )}
        </For>
      </div>
      <button type="button" data-testid="stack-reset" onClick={() => setCards([...names])}>
        Reset
      </button>
    </div>
  );
}
