import type { Snippets } from '../demos/types.ts';
import {
  type Framework,
  frameworkLabels,
  frameworks,
  setFramework,
  useFramework,
} from '../lib/framework.ts';
import type { CodeLanguage } from '../lib/highlight.ts';
import { CodeFrame, CopyButton, HighlightedCode } from './code-block.tsx';

const languages: Record<Framework, CodeLanguage> = {
  react: 'tsx',
  vue: 'vue',
  svelte: 'svelte',
  solid: 'tsx',
  html: 'html',
  js: 'ts',
};
const htmlFallback = '<!-- These options need JavaScript. See the JS tab. -->';

export function CodePanel({ snippets }: { snippets: Snippets }) {
  const framework = useFramework();
  const code = snippets[framework] ?? htmlFallback;
  return (
    <CodeFrame
      header={
        <>
          <div role="tablist" aria-label="Framework" className="flex">
            {frameworks.map((name) => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={name === framework}
                onClick={() => setFramework(name)}
                className={`rounded-md px-2 py-1 text-[11.5px] aria-selected:font-semibold aria-selected:text-ink ${snippets[name] === null ? 'text-ink-faint' : 'text-ink-soft'}`}
              >
                {frameworkLabels[name]}
              </button>
            ))}
          </div>
          <span className="ml-auto">
            <CopyButton code={code} />
          </span>
        </>
      }
    >
      <HighlightedCode code={code} language={languages[framework]} />
    </CodeFrame>
  );
}
