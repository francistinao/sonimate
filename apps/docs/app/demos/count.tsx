import { useIntent } from '@sonimate/react';
import {
  feedbackAttributes,
  feedbackControls,
  feedbackInitial,
  feedbackOf,
} from './intent-options.ts';
import { elementIntentSnippets } from './snippets.ts';
import { type Demo, type DemoState, num, text } from './types.ts';

const formats = {
  integer: { maximumFractionDigits: 0 },
  decimal: { maximumFractionDigits: 2 },
  'currency:PHP': { style: 'currency', currency: 'PHP' },
} as const;
const restDuration = 0.8;

function formatOf(state: DemoState) {
  const name = text(state, 'format');
  return name in formats ? formats[name as keyof typeof formats] : formats.integer;
}

function optionsOf(state: DemoState) {
  const duration = num(state, 'duration');
  return {
    format: formatOf(state),
    ...(duration === restDuration ? {} : { duration }),
    ...feedbackOf(state),
  };
}

function CountStage({ state }: { state: DemoState }) {
  const ref = useIntent<HTMLSpanElement>('count', optionsOf(state));
  return (
    <span
      ref={ref}
      data-value={num(state, 'value')}
      className="font-semibold text-[44px] tabular-nums tracking-tight"
    >
      0
    </span>
  );
}

export const countDemo: Demo = {
  id: 'count',
  title: 'Count',
  tagline: 'Numbers that roll to their new value.',
  initial: { value: 1280, format: 'integer', duration: restDuration, ...feedbackInitial },
  controls: [
    { kind: 'slider', key: 'value', label: 'Value', min: 0, max: 5000, step: 10, quick: true },
    { kind: 'segmented', key: 'format', label: 'Format', options: Object.keys(formats) },
    { kind: 'slider', key: 'duration', label: 'Duration', min: 0.2, max: 2, step: 0.1, unit: 's' },
    ...feedbackControls,
  ],
  Stage: CountStage,
  code: (state) =>
    elementIntentSnippets({
      intent: 'count',
      component: 'Revenue',
      tag: 'span',
      label: '0',
      extra: ` data-value="${num(state, 'value')}"`,
      options: optionsOf(state),
      attributes: {
        format: text(state, 'format'),
        duration:
          num(state, 'duration') === restDuration ? undefined : String(num(state, 'duration')),
        ...feedbackAttributes(state),
      },
    }),
};
