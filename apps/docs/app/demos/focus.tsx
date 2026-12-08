import { useIntent } from '@sonimate/react';
import {
  feedbackControls,
  optInFeedbackAttributes,
  optInFeedbackInitial,
  optInFeedbackOf,
} from './intent-options.ts';
import { elementIntentSnippets } from './snippets.ts';
import type { Demo, DemoState } from './types.ts';

const ring = { outline: 'calc(var(--sonimate-focus, 0) * 3px) solid #0a84ff', outlineOffset: 2 };

function FocusButton({ label, state }: { label: string; state: DemoState }) {
  const ref = useIntent<HTMLButtonElement>('focus', optInFeedbackOf(state));
  return (
    <button ref={ref} type="button" className="mac-button focus-visible:outline-none" style={ring}>
      {label}
    </button>
  );
}

function FocusStage({ state }: { state: DemoState }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-3">
        {['Back', 'Skip', 'Continue'].map((label) => (
          <FocusButton key={label} label={label} state={state} />
        ))}
      </div>
      <p className="m-0 text-[12px] text-ink-faint">Click here, then press Tab.</p>
    </div>
  );
}

export const focusDemo: Demo = {
  id: 'focus',
  title: 'Focus',
  tagline: 'A focus ring that springs in for keyboard users.',
  initial: optInFeedbackInitial,
  controls: feedbackControls,
  Stage: FocusStage,
  code: (state) =>
    elementIntentSnippets({
      intent: 'focus',
      component: 'ContinueButton',
      tag: 'button',
      label: 'Continue',
      extra: ' class="ring"',
      options: optInFeedbackOf(state),
      attributes: optInFeedbackAttributes(state),
    }),
};
