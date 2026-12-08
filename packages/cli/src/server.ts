import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { cueNames, easingCurves, easings, soft } from 'sonimate';
import { effects } from 'sonimate/effects';
import { z } from 'zod';
import packageJson from '../package.json' with { type: 'json' };
import {
  attributes,
  type Framework,
  setupGuides,
  type Topic,
  topicById,
  topics,
} from './reference.ts';

const frameworks = [
  'react',
  'vue',
  'svelte',
  'solid',
  'html',
  'js',
] as const satisfies readonly Framework[];
const frameworkLabels: Readonly<Record<Framework, string>> = {
  react: 'React (@sonimate/react)',
  vue: 'Vue (@sonimate/vue)',
  svelte: 'Svelte 5 (@sonimate/svelte)',
  solid: 'Solid 2 (@sonimate/solid)',
  html: 'Plain HTML, Blade or Inertia (data-sonimate attributes)',
  js: 'Plain TypeScript (sonimate)',
};

const text = (value: string) => ({ content: [{ type: 'text' as const, text: value }] });
const failure = (value: string) => ({ ...text(value), isError: true });

const cell = (value: string) => value.replaceAll('|', '\\|');

const languages: Readonly<Record<Framework, string>> = {
  react: 'tsx',
  vue: 'html',
  svelte: 'svelte',
  solid: 'tsx',
  html: 'html',
  js: 'tsx',
};

const fence = (code: string, framework: Framework) =>
  `\`\`\`${languages[framework]}\n${code}\n\`\`\``;

function describeTopic(topic: Topic, framework?: Framework): string {
  const lines = [`# ${topic.title} (${topic.id})`, '', topic.summary];
  if (topic.options.length > 0) {
    lines.push(
      '',
      '## Options',
      '',
      '| Name | Type | Default | Description |',
      '| --- | --- | --- | --- |',
    );
    for (const row of topic.options) {
      lines.push(
        `| ${cell(row.name)} | \`${cell(row.type)}\` | ${cell(row.defaultValue)} | ${cell(row.description)} |`,
      );
    }
  }
  const chosen = framework === undefined ? frameworks : [framework];
  const examples = chosen.flatMap((key) => {
    const code = topic.examples[key];
    return code === undefined ? [] : [`### ${frameworkLabels[key]}`, '', fence(code, key), ''];
  });
  lines.push('', '## Examples', '');
  if (examples.length > 0) lines.push(...examples);
  else
    lines.push(
      `No ${framework} example. Use the plain TypeScript API:`,
      '',
      fence(topic.examples.js ?? '', 'js'),
      '',
    );
  if (topic.notes.length > 0) lines.push('## Notes', '', ...topic.notes.map((note) => `- ${note}`));
  return lines.join('\n').trimEnd();
}

const topicIds = topics.map((topic) => topic.id).join(', ');

export function createServer(): McpServer {
  const server = new McpServer({ name: 'sonimate', version: packageJson.version });

  server.registerTool(
    'list_intents',
    {
      title: 'List intents and topics',
      description:
        'Lists every Sonimate intent and topic (press, toggle, open, notify, swipe, drag, pull, effects, sounds, page transitions) with a one-line summary. Start here.',
      annotations: { readOnlyHint: true },
    },
    () => text(topics.map((topic) => `- ${topic.id}: ${topic.summary}`).join('\n')),
  );

  server.registerTool(
    'get_intent',
    {
      title: 'Get an intent',
      description:
        'Returns the options table, examples and notes for one intent or topic, optionally for one framework.',
      inputSchema: {
        name: z.string().describe(`One of: ${topicIds}`),
        framework: z
          .enum(frameworks)
          .optional()
          .describe('Only return the example for this framework.'),
      },
      annotations: { readOnlyHint: true },
    },
    ({ name, framework }) => {
      const topic = topicById(name);
      return topic === undefined
        ? failure(`Unknown intent "${name}". Use one of: ${topicIds}`)
        : text(describeTopic(topic, framework));
    },
  );

  server.registerTool(
    'search_docs',
    {
      title: 'Search the docs',
      description: 'Searches intents, options and data-sonimate attributes for a keyword.',
      inputSchema: { query: z.string().min(1) },
      annotations: { readOnlyHint: true },
    },
    ({ query }) => {
      const needle = query.toLowerCase();
      const matches = (...values: readonly string[]) =>
        values.some((value) => value.toLowerCase().includes(needle));
      const found = topics.filter((topic) =>
        matches(
          topic.id,
          topic.title,
          topic.summary,
          ...topic.notes,
          ...topic.options.flatMap((row) => [row.name, row.description]),
        ),
      );
      const foundAttributes = attributes.filter(([name, meaning]) => matches(name, meaning));
      if (found.length === 0 && foundAttributes.length === 0) {
        return text(`No matches for "${query}". Topics: ${topicIds}`);
      }
      return text(
        [
          ...found.map((topic) => `- ${topic.id}: ${topic.summary}`),
          ...foundAttributes.map(([name, meaning]) => `- ${name}: ${meaning}`),
          '',
          'Call get_intent for details.',
        ].join('\n'),
      );
    },
  );

  server.registerTool(
    'list_effects',
    {
      title: 'List effects',
      description:
        'Lists the ready-made effects from sonimate/effects with their kind and sound cues.',
      inputSchema: { kind: z.enum(['enter', 'exit', 'attention']).optional() },
      annotations: { readOnlyHint: true },
    },
    ({ kind }) =>
      text(
        Object.entries(effects)
          .filter(([, effect]) => kind === undefined || effect.kind === kind)
          .map(
            ([name, effect]) =>
              `- ${name} (${effect.kind}): ${effect.sound.map((sound) => sound.cue).join(', ') || 'silent'}`,
          )
          .join('\n'),
      ),
  );

  server.registerTool(
    'list_cues',
    {
      title: 'List sound cues',
      description:
        'Lists every generated sound cue with its volume category, for play(cue) and configureAudio({ categories }).',
      annotations: { readOnlyHint: true },
    },
    () => text(cueNames.map((cue) => `- ${cue}  ${soft.cues[cue].category}`).join('\n')),
  );

  server.registerTool(
    'list_easings',
    {
      title: 'List easings',
      description: 'Lists the easing curves exported by sonimate for tween transitions.',
      annotations: { readOnlyHint: true },
    },
    () =>
      text(
        [
          `On the easings object: ${Object.keys(easings).join(', ')}`,
          `Named exports: ${Object.keys(easingCurves).join(', ')}`,
          '',
          "Spring presets: 'smooth', 'snappy', 'bouncy', or { type: 'spring', duration, bounce }.",
        ].join('\n'),
      ),
  );

  server.registerTool(
    'get_setup',
    {
      title: 'Get setup',
      description: 'Returns the install command and one-time setup code for a framework.',
      inputSchema: { framework: z.enum(frameworks) },
      annotations: { readOnlyHint: true },
    },
    ({ framework }) => {
      const guide = setupGuides[framework];
      return text(
        [
          `# ${frameworkLabels[framework]}`,
          '',
          '```sh',
          guide.install,
          '```',
          '',
          fence(guide.code, framework),
        ].join('\n'),
      );
    },
  );

  return server;
}
