import { useIntent } from '@sonimate/react';
import {
  feedbackAttributes,
  feedbackControls,
  feedbackInitial,
  feedbackOf,
} from './intent-options.ts';
import { elementIntentSnippets } from './snippets.ts';
import { type Demo, type DemoState, num } from './types.ts';

function ProgressStage({ state }: { state: DemoState }) {
  const ref = useIntent<HTMLDivElement>('progress', feedbackOf(state));
  const value = num(state, 'value');
  return (
    <div className="flex w-64 flex-col gap-2">
      <div
        ref={ref}
        role="progressbar"
        aria-label="Upload"
        aria-valuenow={value}
        aria-valuemax={100}
        className="h-2 overflow-hidden rounded-full bg-raised shadow-[var(--shadow-raised)]"
      >
        <span data-part="fill" className="block h-full origin-left bg-[#0a84ff]" />
      </div>
      <p className="m-0 text-right text-[12px] text-ink-soft tabular-nums">{value}%</p>
    </div>
  );
}

export const progressDemo: Demo = {
  id: 'progress',
  title: 'Progress',
  tagline: 'Bars that glide, with a chime at 100%.',
  initial: { value: 40, ...feedbackInitial },
  controls: [
    {
      kind: 'slider',
      key: 'value',
      label: 'Value',
      min: 0,
      max: 100,
      step: 5,
      unit: '%',
      quick: true,
    },
    ...feedbackControls,
  ],
  Stage: ProgressStage,
  code: (state) =>
    elementIntentSnippets({
      intent: 'progress',
      component: 'UploadBar',
      tag: 'div',
      label: '<span data-part="fill" />',
      extra: ` role="progressbar" aria-valuenow="${num(state, 'value')}" aria-valuemax="100"`,
      options: feedbackOf(state),
      attributes: feedbackAttributes(state),
    }),
};
