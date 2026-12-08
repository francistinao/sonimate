import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import { headingId } from '../lib/heading-id.ts';
import type { SearchEntry } from '../lib/search.ts';
import { topicGroupOf, topics } from './topics.tsx';

const decode = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

function headingsOf(Body: (typeof topics)[number]['Body']): SearchEntry['headings'] {
  if (!Body) return [];
  const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Body)));
  return Array.from(html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g), ([, inner = '']) => {
    const text = decode(inner);
    return { id: headingId(text), text };
  });
}

it('matches the committed search index', async () => {
  const entries: SearchEntry[] = topics.map((topic) => ({
    slug: topic.slug,
    group: topicGroupOf(topic.slug),
    title: topic.title,
    description: topic.description,
    headings: headingsOf(topic.Body),
  }));
  await expect(`${JSON.stringify(entries, null, 2)}\n`).toMatchFileSnapshot('./search-index.json');
});
