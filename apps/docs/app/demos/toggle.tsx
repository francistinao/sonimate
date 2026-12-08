import { useIntent } from '@sonimate/react';
import { useState } from 'react';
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
import { toggleReplay } from './replays.ts';
import { elementIntentSnippets } from './snippets.ts';
import type { Demo, DemoState } from './types.ts';

function ToggleStage({ state }: { state: DemoState }) {
  const [checked, setChecked] = useState(true);
  const ref = useIntent<HTMLButtonElement>('toggle', {
    transition: transitionOf(state),
    ...feedbackOf(state),
  });
  return (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Notifications"
      data-replay
      onClick={() => setChecked((value) => !value)}
      className="relative h-[31px] w-[51px] rounded-full bg-fill transition-colors duration-200 aria-checked:bg-[#34c759]"
    >
      <span
        data-part="thumb"
        className="absolute top-[2px] left-[2px] size-[27px] rounded-full bg-white shadow-[0_3px_8px_rgb(0_0_0/0.15),0_1px_1px_rgb(0_0_0/0.16)]"
      />
    </button>
  );
}

export const toggleDemo: Demo = {
  id: 'toggle',
  title: 'Toggle',
  tagline: 'Switches with weight.',
  initial: { ...transitionInitial('snappy'), ...feedbackInitial },
  controls: [...transitionControls, ...feedbackControls],
  Stage: ToggleStage,
  tuning: {
    defaultTransition: 'snappy',
    moments: () => ['start'],
    replay: (element, transition, sound) => toggleReplay(element, transition, sound),
  },
  code: (state) =>
    elementIntentSnippets({
      intent: 'toggle',
      component: 'NotificationsSwitch',
      tag: 'button',
      label: '<span data-part="thumb" />',
      extra: ' role="switch" aria-checked="true"',
      options: { transition: printableTransition(state, 'snappy'), ...feedbackOf(state) },
      attributes: isCustomSpring(state)
        ? null
        : { transition: presetAttribute(state, 'snappy'), ...feedbackAttributes(state) },
    }),
};
