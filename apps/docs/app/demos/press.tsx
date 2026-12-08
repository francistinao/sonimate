import { useIntent } from '@sonimate/react';
import {
  feedbackAttributes,
  feedbackControls,
  feedbackInitial,
  feedbackOf,
  isCustomSpring,
  presetAttribute,
  printableTransition,
  transitionControls,
  transitionInitial,
  transitionOf,
} from './intent-options.ts';
import { pressReplay } from './replays.ts';
import { elementIntentSnippets } from './snippets.ts';
import { type Demo, type DemoState, num } from './types.ts';

const restScale = 0.97;

function scaleOf(state: DemoState) {
  const scale = num(state, 'scale');
  return scale === restScale ? {} : { scale };
}

function PressStage({ state }: { state: DemoState }) {
  const ref = useIntent<HTMLButtonElement>('press', {
    ...scaleOf(state),
    transition: transitionOf(state),
    ...feedbackOf(state),
  });
  return (
    <button ref={ref} type="button" className="mac-button" data-replay>
      Save changes
    </button>
  );
}

export const pressDemo: Demo = {
  id: 'press',
  title: 'Press',
  tagline: 'Buttons that dip and click.',
  initial: { scale: 0.9, ...transitionInitial('snappy'), ...feedbackInitial },
  controls: [
    {
      kind: 'slider',
      key: 'scale',
      label: 'Scale',
      hint: 'How far it dips',
      min: 0.8,
      max: 1,
      step: 0.01,
      quick: true,
    },
    ...transitionControls,
    ...feedbackControls,
  ],
  Stage: PressStage,
  tuning: {
    defaultTransition: 'snappy',
    shapes: 'Shapes the release',
    moments: () => ['start'],
    replay: (element, transition, sound, state) =>
      pressReplay(element, transition, sound, num(state, 'scale')),
  },
  code: (state) =>
    elementIntentSnippets({
      intent: 'press',
      component: 'SaveButton',
      tag: 'button',
      label: 'Save changes',
      options: {
        ...scaleOf(state),
        transition: printableTransition(state, 'snappy'),
        ...feedbackOf(state),
      },
      attributes: isCustomSpring(state)
        ? null
        : {
            scale: num(state, 'scale') === restScale ? undefined : String(num(state, 'scale')),
            transition: presetAttribute(state, 'snappy'),
            ...feedbackAttributes(state),
          },
    }),
};
