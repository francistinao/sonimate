import { useRef } from 'react';
import {
  type AttentionEffect,
  blurIn,
  blurOut,
  bounce,
  collapse,
  dropIn,
  type Effect,
  type EnterEffect,
  type ExitEffect,
  fadeDown,
  fadeIn,
  fadeOut,
  fadeOutDown,
  fadeUp,
  fallAway,
  flash,
  flipIn,
  flipOut,
  glow,
  heartbeat,
  jello,
  nudge,
  popIn,
  popOut,
  pulse,
  reveal,
  riseIn,
  runEffect,
  scaleIn,
  scaleOut,
  slideInLeft,
  slideInRight,
  slideOutLeft,
  slideOutRight,
  tada,
  wiggle,
  wobble,
} from 'sonimate/effects';
import { usePlayground } from '../config/config-context.tsx';

const enters: readonly EnterEffect[] = [
  fadeIn,
  fadeUp,
  fadeDown,
  slideInLeft,
  slideInRight,
  scaleIn,
  popIn,
  dropIn,
  flipIn,
  blurIn,
  riseIn,
  reveal,
];
const exits: readonly ExitEffect[] = [
  fadeOut,
  fadeOutDown,
  slideOutLeft,
  slideOutRight,
  scaleOut,
  popOut,
  fallAway,
  flipOut,
  blurOut,
  collapse,
];
const attentions: readonly AttentionEffect[] = [
  nudge,
  pulse,
  bounce,
  wobble,
  jello,
  heartbeat,
  tada,
  wiggle,
  flash,
  glow,
];

const comeBackMs = 700;

function EffectGroup({
  title,
  group,
  list,
}: {
  title: string;
  group: Effect['kind'];
  list: readonly Effect[];
}) {
  const { intentOptions } = usePlayground();
  const stage = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  const run = (effect: Effect) => {
    const element = stage.current;
    if (!element) return;
    clearTimeout(timer.current);
    const done = runEffect(element, effect, intentOptions).finished;
    if (effect.kind !== 'exit') return;
    void done.then(() => {
      timer.current = window.setTimeout(() => {
        for (const key of Object.keys(effect.values)) element.style.removeProperty(key);
        runEffect(element, fadeIn, { sound: false });
      }, comeBackMs);
    });
  };

  return (
    <div className="effect-group">
      <h3>{title}</h3>
      <div className="effect-stage-wrap">
        <div ref={stage} className="effect-stage" data-testid={`effect-stage-${group}`}>
          {title}
        </div>
      </div>
      <div className="cue-grid">
        {list.map((effect) => (
          <button
            key={effect.name}
            type="button"
            className="chip"
            data-testid={`effect-${effect.name}`}
            onClick={() => run(effect)}
          >
            {effect.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function EffectGallery() {
  return (
    <div className="effect-gallery" data-testid="effect-gallery">
      <EffectGroup title="Enter" group="enter" list={enters} />
      <EffectGroup title="Exit" group="exit" list={exits} />
      <EffectGroup title="Attention" group="attention" list={attentions} />
    </div>
  );
}
