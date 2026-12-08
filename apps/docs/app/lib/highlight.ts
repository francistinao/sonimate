import { useEffect, useState } from 'react';
import type { HighlighterCore } from 'shiki/core';

export type CodeLanguage = 'tsx' | 'vue' | 'svelte' | 'html' | 'ts' | 'bash' | 'json';

let loading: Promise<HighlighterCore> | null = null;

function loadHighlighter(): Promise<HighlighterCore> {
  loading ??= Promise.all([import('shiki/core'), import('shiki/engine/javascript')]).then(
    ([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
      createHighlighterCore({
        themes: [
          import('shiki/themes/github-light-default.mjs'),
          import('shiki/themes/github-dark-default.mjs'),
        ],
        langs: [
          import('shiki/langs/tsx.mjs'),
          import('shiki/langs/vue.mjs'),
          import('shiki/langs/svelte.mjs'),
          import('shiki/langs/html.mjs'),
          import('shiki/langs/typescript.mjs'),
          import('shiki/langs/bash.mjs'),
          import('shiki/langs/json.mjs'),
        ],
        engine: createJavaScriptRegexEngine(),
      }),
  );
  return loading;
}

const languageIds: Record<CodeLanguage, string> = {
  tsx: 'tsx',
  vue: 'vue',
  svelte: 'svelte',
  html: 'html',
  ts: 'typescript',
  bash: 'bash',
  json: 'json',
};

export function useHighlighted(code: string, language: CodeLanguage): string | null {
  const [highlighter, setHighlighter] = useState<HighlighterCore | null>(null);
  useEffect(() => {
    let live = true;
    void loadHighlighter().then((loaded) => {
      if (live) setHighlighter(loaded);
    });
    return () => {
      live = false;
    };
  }, []);
  if (!highlighter) return null;
  return highlighter.codeToHtml(code, {
    lang: languageIds[language],
    themes: { light: 'github-light-default', dark: 'github-dark-default' },
    defaultColor: false,
  });
}
