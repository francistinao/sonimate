import { useRef } from 'react';
import { animate, type Easing, easingCurves, easings } from 'sonimate';
import { type Demo, type DemoState, num, text } from './types.ts';

const table: Readonly<Record<string, Easing>> = { ...easings, ...easingCurves };
const easeNames = Object.keys(table);
const track = 200;

const easeOf = (state: DemoState): Easing => table[text(state, 'ease')] ?? easings.easeOut;

function curvePath(ease: Easing): string {
  const points = Array.from({ length: 61 }, (_, index) => {
    const progress = index / 60;
    return `${(progress * 100).toFixed(1)},${(80 - ease(progress) * 60).toFixed(1)}`;
  });
  return `M${points.join(' L')}`;
}

function EasingsStage({ state }: { state: DemoState }) {
  const dot = useRef<HTMLDivElement>(null);
  const ease = easeOf(state);
  const run = () => {
    const element = dot.current;
    if (!element) return;
    const forward = element.dataset.at !== 'end';
    element.dataset.at = forward ? 'end' : 'start';
    animate(
      element,
      { translate: `${forward ? track : 0}px 0px` },
      {
        transition: { type: 'tween', duration: num(state, 'duration'), ease },
      },
    );
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <svg viewBox="0 -10 100 100" className="h-28 w-36 overflow-visible" aria-hidden>
        <path
          d="M0,80 L100,80 M0,20 L100,20"
          stroke="var(--line)"
          strokeDasharray="2 3"
          fill="none"
        />
        <path d={curvePath(ease)} stroke="var(--accent)" strokeWidth="2" fill="none" />
      </svg>
      <div className="relative h-6 rounded-full bg-fill" style={{ width: track + 24 }}>
        <div ref={dot} className="absolute top-0 left-0 size-6 rounded-full bg-accent shadow-md" />
      </div>
      <button type="button" className="mac-button secondary" onClick={run}>
        Run
      </button>
    </div>
  );
}

export const easingsDemo: Demo = {
  id: 'easings',
  title: 'Easings',
  tagline: '30 curves, from gentle sines to elastic and bounce.',
  initial: { ease: 'easeOutBack', duration: 0.6 },
  controls: [
    { kind: 'select', key: 'ease', label: 'Curve', options: easeNames, quick: true },
    {
      kind: 'slider',
      key: 'duration',
      label: 'Duration',
      min: 0.2,
      max: 1.5,
      step: 0.05,
      unit: 's',
      quick: true,
    },
  ],
  Stage: EasingsStage,
  code: (state) => {
    const ease = text(state, 'ease');
    const call = `animate(dot, { translate: '200px 0px' }, {
  transition: { type: 'tween', duration: ${num(state, 'duration')}, ease: ${ease in easings ? `easings.${ease}` : ease} },
});`;
    const imports = ease in easings ? 'animate, easings' : `animate, ${ease}`;
    return {
      react: `import { ${imports} } from 'sonimate';

${call}`,
      vue: `<script setup lang="ts">
import { ${imports} } from 'sonimate';

${call}
</script>`,
      svelte: `<script lang="ts">
import { ${imports} } from 'sonimate';

${call}
</script>`,
      solid: `import { ${imports} } from 'sonimate';

${call}`,
      html: null,
      js: `import { ${imports} } from 'sonimate';

${call}`,
    };
  },
};
