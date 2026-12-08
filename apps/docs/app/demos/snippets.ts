import { literal, type Printable, trailingOptions } from '../lib/literal.ts';
import { htmlAttributes } from './intent-options.ts';
import type { Snippets } from './types.ts';

export interface ElementIntent {
  intent: string;
  component: string;
  tag: string;
  label: string;
  extra?: string;
  options: Readonly<Record<string, Printable | undefined>>;
  attributes: Readonly<Record<string, string | undefined>> | null;
}

export function vueBinding(
  intent: string,
  options: Readonly<Record<string, Printable | undefined>>,
) {
  const printed = literal(options);
  return printed === '{}' ? `'${intent}'` : `{ intent: '${intent}', ${printed.slice(2, -2)} }`;
}

export const autoScript = `<script type="module">
  import { init } from 'sonimate/auto';
  init();
</script>`;

export function elementIntentSnippets(spec: ElementIntent): Snippets {
  const extra = spec.extra ?? '';
  const element = (binding: string) => `<${spec.tag}${binding}${extra}>${spec.label}</${spec.tag}>`;
  return {
    react: `import { useIntent } from '@sonimate/react';

export function ${spec.component}() {
  const ref = useIntent('${spec.intent}'${trailingOptions(spec.options)});
  return ${element(' ref={ref}')};
}`,
    vue: `<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
</script>

<template>
  ${element(` v-sonimate="${vueBinding(spec.intent, spec.options)}"`)}
</template>`,
    svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';
</script>

${element(` {@attach intent('${spec.intent}'${trailingOptions(spec.options)})}`)}`,
    solid: `import { intent } from '@sonimate/solid';

export const ${spec.component} = () => (
  ${element(` ref={intent('${spec.intent}'${trailingOptions(spec.options)})}`)}
);`,
    html: spec.attributes
      ? `${element(` data-sonimate="${spec.intent}"${htmlAttributes(spec.attributes)}`)}

${autoScript}`
      : null,
    js: `import { ${spec.intent} } from 'sonimate/intents';

const element = document.querySelector('${spec.tag}');
if (element) ${spec.intent}(element${trailingOptions(spec.options)});`,
  };
}
