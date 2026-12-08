import { attributes } from '@sonimate/cli/reference';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { CodeBlock } from '../components/code-block.tsx';
import { frameworkLabels } from '../lib/framework.ts';

export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 text-[15px] text-ink leading-relaxed [&_a]:text-accent [&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-fill [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[13px] [&_h2]:mt-6 [&_h2]:mb-0 [&_h2]:font-semibold [&_h2]:text-[20px] [&_h2]:tracking-tight [&_p]:m-0 [&_ul]:m-0 [&_ul]:pl-5">
      {children}
    </div>
  );
}

export function IntroductionPage() {
  return (
    <Prose>
      <p>
        Sonimate gives an interface the feel of a native app. Buttons dip when pressed, switches
        slide with a spring, sheets rise with weight, and rows swipe away with momentum. Each
        movement can carry a short, quiet sound that is generated in code at the moment it plays.
      </p>
      <p>
        It is headless. There are no components to adopt and no styles to override. You attach an{' '}
        <strong>intent</strong>, such as <code>press</code>, <code>toggle</code> or{' '}
        <code>swipe</code>, to markup you already have, and Sonimate handles the motion and the
        sound.
      </p>
      <h2>Why it helps</h2>
      <ul>
        <li>Interactions feel physical: interruptible springs, momentum and rubber-band edges.</li>
        <li>Feedback reaches the ear as well as the eye, so actions feel confirmed.</li>
        <li>Nothing to download: the sounds are synthesised, so there are no audio files.</li>
        <li>It respects reduced motion: movement fades, and confirmation sounds stay.</li>
        <li>
          It works next to framer-motion. Pass <code>motion: false</code> to add only the sound.
        </li>
      </ul>
      <h2>Where to go next</h2>
      <p>
        <Link to="/docs/installation">Install it</Link>, then follow the{' '}
        <Link to="/docs/quick-start">quick start</Link>, or <Link to="/#try">try every intent</Link>{' '}
        on the home page.
      </p>
    </Prose>
  );
}

export function InstallationPage() {
  return (
    <Prose>
      <h2>React</h2>
      <CodeBlock language="bash" code="pnpm add sonimate @sonimate/react" />
      <h2>Vue</h2>
      <CodeBlock language="bash" code="pnpm add sonimate @sonimate/vue" />
      <h2>Svelte</h2>
      <CodeBlock language="bash" code="pnpm add sonimate @sonimate/svelte" />
      <h2>Solid</h2>
      <CodeBlock language="bash" code="pnpm add sonimate @sonimate/solid" />
      <h2>Plain HTML, Blade or Inertia</h2>
      <CodeBlock language="bash" code="pnpm add sonimate" />
      <p>
        Sonimate is ESM only and safe to import during server rendering: nothing touches the window
        until an intent is attached.
      </p>
      <h2>Turn on sound</h2>
      <p>
        Browsers keep audio locked until the first click or key press. Call{' '}
        <code>configureAudio</code> once at startup. It creates the engine lazily and unlocks it on
        the first gesture.
      </p>
      <CodeBlock
        language="ts"
        title="main.ts"
        code={`import { configureAudio } from 'sonimate';

configureAudio({ volume: 0.8 });`}
      />
    </Prose>
  );
}

export function QuickStartPage() {
  return (
    <Prose>
      <p>
        Three intents cover most of an app: press for buttons, toggle for switches and open for
        sheets.
      </p>
      <CodeBlock
        language="tsx"
        title="settings.tsx"
        code={`import { useIntent } from '@sonimate/react';
import { useState } from 'react';

export function Settings() {
  const [on, setOn] = useState(true);
  const save = useIntent('press');
  const toggle = useIntent('toggle');
  const sheet = useIntent<HTMLDialogElement>('open');

  return (
    <>
      <button ref={toggle} role="switch" aria-checked={on} onClick={() => setOn(!on)}>
        <span data-part="thumb" />
      </button>
      <button ref={save} onClick={() => sheet.show()}>Save</button>
      <dialog ref={sheet}>
        Saved.
        <button onClick={() => sheet.hide()}>Done</button>
      </dialog>
    </>
  );
}`}
      />
      <p>
        Every intent takes the same three options: <code>transition</code> to change the feel,{' '}
        <code>sound: false</code> to silence it and <code>motion: false</code> to keep only the
        sound.
      </p>
    </Prose>
  );
}

const frameworkGuides = {
  react: {
    intro:
      'useIntent(name, options) returns a ref callback. Put it on any element. It attaches when the element mounts and cleans up when it unmounts. For dialogs and toasts the ref also has show() and hide(); for success and error it has play().',
    code: `import { useIntent } from '@sonimate/react';

export function Toolbar() {
  const share = useIntent('press', { transition: 'bouncy' });
  return <button ref={share}>Share</button>;
}`,
    language: 'tsx',
    extra: `import { Presence } from '@sonimate/react';

<Presence enter={{ opacity: 0, scale: 0.96 }} exit={{ opacity: 0, scale: 0.96 }} transition="snappy">
  {open ? <Panel key="panel" /> : null}
</Presence>`,
    extraTitle: 'Exit animations',
  },
  vue: {
    intro:
      'Register the v-sonimate directive and give it an intent name, or an object with intent and options. Use useIntent with a template ref when you need show(), hide() or play().',
    code: `<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
</script>

<template>
  <button v-sonimate="'press'">Share</button>
  <div v-sonimate="{ intent: 'drag', axis: 'x' }" />
</template>`,
    language: 'vue',
    extra: `<script setup lang="ts">
import { presenceHooks } from '@sonimate/vue';

const hooks = presenceHooks({ enter: { opacity: 0 }, exit: { opacity: 0 }, transition: 'snappy' });
</script>

<template>
  <Transition :css="false" v-bind="hooks">
    <Panel v-if="open" />
  </Transition>
</template>`,
    extraTitle: 'Transition hooks',
  },
  svelte: {
    intro:
      'intent(name, options) returns an attachment. Put it on any element with {@attach}. It attaches when the element mounts and cleans up when it leaves. Keep the value in a const when you need show() and hide() for dialogs and toasts, or play() for success and error. Needs Svelte 5.29 or later.',
    code: `<script lang="ts">
  import { intent } from '@sonimate/svelte';

  const sheet = intent('open');
</script>

<button {@attach intent(['press', 'hover'])} onclick={() => sheet.show()}>Share</button>
<dialog {@attach sheet}>
  <button onclick={() => sheet.hide()}>Done</button>
</dialog>`,
    language: 'svelte',
    extra: `<script lang="ts">
  import { enter, exit } from '@sonimate/svelte';
</script>

{#if open}
  <div
    in:enter={{ values: { opacity: 0, scale: 0.96 } }}
    out:exit={{ values: { opacity: 0, scale: 0.96 }, transition: 'snappy' }}
  >
    Panel
  </div>
{/if}`,
    extraTitle: 'Exit animations',
  },
  solid: {
    intro:
      'intent(name, options) returns a ref. Put it on any element with ref={...}. It attaches when the element is created and cleans up with its owner. The same value has show() and hide() for dialogs and toasts, and play() for success and error. Solid 2 keeps aria-checked and aria-invalid only as strings, so pass String(value).',
    code: `import { intent } from '@sonimate/solid';

export function Toolbar() {
  const sheet = intent('open');
  return (
    <>
      <button ref={intent(['press', 'hover'])} onClick={() => sheet.show()}>Share</button>
      <dialog ref={sheet}>
        <button onClick={() => sheet.hide()}>Done</button>
      </dialog>
    </>
  );
}`,
    language: 'tsx',
    extra: `import { Presence } from '@sonimate/solid';
import { Show } from 'solid-js';

<Presence enter={{ opacity: 0, scale: 0.96 }} exit={{ opacity: 0, scale: 0.96 }} transition="snappy">
  <Show when={open()}>
    <Panel />
  </Show>
</Presence>`,
    extraTitle: 'Exit animations',
  },
} as const;

export function FrameworkPage({ framework }: { framework: keyof typeof frameworkGuides }) {
  const guide = frameworkGuides[framework];
  return (
    <Prose>
      <p>{guide.intro}</p>
      <CodeBlock language={guide.language} code={guide.code} />
      <h2>{guide.extraTitle}</h2>
      <CodeBlock language={guide.language} code={guide.extra} />
      <p>
        Every intent page shows its code for {frameworkLabels[framework]}. Pick the tab once and the
        whole site remembers it.
      </p>
    </Prose>
  );
}

export function HtmlPage() {
  return (
    <Prose>
      <p>
        For server-rendered pages, add <code>data-sonimate</code> attributes and start{' '}
        <code>sonimate/auto</code> once. It binds every matching element, including ones added
        later, and unbinds them when they leave the page.
      </p>
      <CodeBlock
        language="html"
        title="layout.blade.php"
        code={`<button data-sonimate="press">Save</button>

<button data-sonimate="toggle" role="switch" aria-checked="false">
  <span data-part="thumb"></span>
</button>

<li data-sonimate="swipe" data-sonimate-directions="left" data-sonimate-reveal="72">
  Weekly report
</li>

<script type="module">
  import { init } from 'sonimate/auto';
  init();
</script>`}
      />
      <p>
        State intents follow standard attributes, so your existing scripts keep working: toggle
        reads <code>aria-checked</code>, open follows the dialog <code>open</code> attribute and{' '}
        <code>hidden</code>, and error plays when <code>aria-invalid</code> becomes true.
      </p>
      <p>
        See <Link to="/docs/attributes">Data attributes</Link> for the full list.
      </p>
    </Prose>
  );
}

export function AttributesPage() {
  return (
    <Prose>
      <ReferenceTable rows={attributes} />
      <p>
        Two events bubble from swipe and pull: <code>sonimate:swipe</code> with the direction, and{' '}
        <code>sonimate:refresh</code> with <code>waitUntil(promise)</code> to hold the panel open.
      </p>
    </Prose>
  );
}

const mcpConfig = `{
  "mcpServers": {
    "sonimate": {
      "command": "npx",
      "args": ["-y", "@sonimate/cli", "mcp"]
    }
  }
}`;

const mcpTools = [
  ['list_intents', 'Every intent and topic with a one-line summary.'],
  ['get_intent', 'Options, examples and notes for one intent, optionally for one framework.'],
  ['search_docs', 'Searches intents, options and data-sonimate attributes.'],
  ['list_effects', 'The ready-made effects, by kind, with their sounds.'],
  ['list_cues', 'Every generated sound cue and its volume category.'],
  ['list_easings', 'The easing curves and spring presets.'],
  ['get_setup', 'Install command and setup code for React, Vue, HTML or plain TypeScript.'],
] as const;

function ReferenceTable({ rows }: { rows: readonly (readonly [string, string])[] }) {
  return (
    <div className="overflow-hidden rounded-xl bg-raised shadow-[var(--shadow-raised)]">
      <table className="w-full border-collapse text-[13px]">
        <tbody>
          {rows.map(([name, meaning]) => (
            <tr key={name} className="border-line border-b last:border-0">
              <td className="whitespace-nowrap px-4 py-2.5 align-top">
                <code>{name}</code>
              </td>
              <td className="px-4 py-2.5 text-ink-soft">{meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function McpPage() {
  return (
    <Prose>
      <p>
        The Sonimate MCP server gives your coding agent the intents, options, examples, effects and
        sound cues, so it writes working Sonimate code instead of guessing. It runs locally over
        stdio and needs no account.
      </p>
      <h2>Claude Code</h2>
      <CodeBlock language="bash" code="claude mcp add sonimate -- npx -y @sonimate/cli mcp" />
      <h2>Cursor, Windsurf, Claude Desktop and others</h2>
      <p>Add this to the client&rsquo;s MCP config file:</p>
      <CodeBlock language="json" title="mcp.json" code={mcpConfig} />
      <h2>Tools</h2>
      <ReferenceTable rows={mcpTools} />
      <p>
        Every tool is read-only. Ask your agent something like &ldquo;add a swipe-to-delete row with
        Sonimate&rdquo; and it will look up the swipe intent before writing code.
      </p>
    </Prose>
  );
}

export function SkillPage() {
  return (
    <Prose>
      <p>
        The Sonimate skill teaches Claude Code when to reach for Sonimate and how to use it: which
        intent fits an interaction, the data attributes for server-rendered pages, and how to mix it
        with framer-motion. Claude loads it on its own when the task calls for it.
      </p>
      <h2>Install in this project</h2>
      <CodeBlock language="bash" code="npx @sonimate/cli skill" />
      <p>
        This writes <code>.claude/skills/sonimate/SKILL.md</code>. Commit it so everyone on the team
        gets it.
      </p>
      <h2>Install for every project</h2>
      <CodeBlock language="bash" code="npx @sonimate/cli skill --global" />
      <p>
        This writes <code>~/.claude/skills/sonimate/SKILL.md</code>.
      </p>
      <h2>Options</h2>
      <ReferenceTable
        rows={[
          ['--global', 'Install to ~/.claude/skills instead of ./.claude/skills.'],
          ['--dir <path>', 'Install to another skills folder, relative to the current one.'],
          [
            '--overwrite',
            'Replace a skill that is already installed, for example after an update.',
          ],
        ]}
      />
      <p>
        The skill and the <Link to="/docs/mcp">MCP server</Link> work well together: the skill says
        what to build, and the server supplies the exact options.
      </p>
    </Prose>
  );
}
