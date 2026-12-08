import { useIntent } from '@sonimate/react';
import {
  feedbackControls,
  optInFeedbackAttributes,
  optInFeedbackInitial,
  optInFeedbackOf,
} from './intent-options.ts';
import { elementIntentSnippets } from './snippets.ts';
import { type Demo, type DemoState, num } from './types.ts';

const restLift = 2;

function shapeOf(state: DemoState) {
  const lift = num(state, 'lift');
  const tilt = num(state, 'tilt');
  return { ...(lift === restLift ? {} : { lift }), ...(tilt === 0 ? {} : { tilt }) };
}

function HoverStage({ state }: { state: DemoState }) {
  const ref = useIntent<HTMLDivElement>('hover', {
    ...shapeOf(state),
    ...optInFeedbackOf(state),
  });
  return (
    <div
      ref={ref}
      className="w-56 rounded-2xl bg-raised p-5 text-left shadow-[var(--shadow-raised)]"
    >
      <p className="m-0 font-semibold text-[15px]">Pro plan</p>
      <p className="m-0 mt-1 text-[13px] text-ink-soft">Unlimited projects and history.</p>
    </div>
  );
}

export const hoverDemo: Demo = {
  id: 'hover',
  title: 'Hover',
  tagline: 'Cards that lift toward the pointer.',
  initial: { lift: 4, tilt: 6, ...optInFeedbackInitial },
  controls: [
    {
      kind: 'slider',
      key: 'lift',
      label: 'Lift',
      min: 0,
      max: 8,
      step: 1,
      unit: 'px',
      quick: true,
    },
    { kind: 'slider', key: 'tilt', label: 'Tilt', min: 0, max: 12, step: 1, unit: '°' },
    ...feedbackControls,
  ],
  Stage: HoverStage,
  code: (state) =>
    elementIntentSnippets({
      intent: 'hover',
      component: 'PlanCard',
      tag: 'a',
      label: 'Pro plan',
      extra: ' href="/pricing"',
      options: { ...shapeOf(state), ...optInFeedbackOf(state) },
      attributes: {
        lift: num(state, 'lift') === restLift ? undefined : String(num(state, 'lift')),
        tilt: num(state, 'tilt') === 0 ? undefined : String(num(state, 'tilt')),
        ...optInFeedbackAttributes(state),
      },
    }),
};
