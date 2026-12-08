import { For, onCleanup } from 'solid-js';
import { type Effect, effects, fadeIn, runEffect } from 'sonimate/effects';

type Kind = Effect['kind'];

const groups: readonly { kind: Kind; title: string; list: readonly Effect[] }[] = (
  [
    ['enter', 'Enter'],
    ['exit', 'Exit'],
    ['attention', 'Attention'],
  ] as const
).map(([kind, title]) => ({
  kind,
  title,
  list: Object.values(effects).filter((effect) => effect.kind === kind),
}));

const comeBackMs = 700;

export function EffectGallery() {
  const stages = new Map<Kind, HTMLElement>();
  const timers = new Map<Kind, number>();

  const run = (kind: Kind, effect: Effect) => {
    const stage = stages.get(kind);
    if (!stage) return;
    clearTimeout(timers.get(kind));
    const done = runEffect(stage, effect).finished;
    if (effect.kind !== 'exit') return;
    void done.then(() => {
      timers.set(
        kind,
        window.setTimeout(() => {
          for (const key of Object.keys(effect.values)) stage.style.removeProperty(key);
          runEffect(stage, fadeIn, { sound: false });
        }, comeBackMs),
      );
    });
  };

  onCleanup(() => {
    for (const timer of timers.values()) clearTimeout(timer);
  });

  return (
    <div class="effect-gallery" data-testid="effect-gallery">
      <For each={groups}>
        {(group) => (
          <div class="effect-group">
            <h3>{group.title}</h3>
            <div class="effect-stage-wrap">
              <div
                ref={(element) => stages.set(group.kind, element)}
                class="effect-stage"
                data-testid={`effect-stage-${group.kind}`}
              >
                {group.title}
              </div>
            </div>
            <div class="cue-grid">
              <For each={group.list}>
                {(effect) => (
                  <button
                    type="button"
                    class="chip"
                    data-testid={`effect-${effect.name}`}
                    onClick={() => run(group.kind, effect)}
                  >
                    {effect.name}
                  </button>
                )}
              </For>
            </div>
          </div>
        )}
      </For>
    </div>
  );
}
