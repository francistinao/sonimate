export interface SearchEntry {
  slug: string;
  group: string;
  title: string;
  description: string;
  headings: readonly { id: string; text: string }[];
}

export interface SearchResult {
  slug: string;
  title: string;
  group: string;
  headingId?: string;
  headingText?: string;
}

const unmatched = 4;

function rank(entry: SearchEntry, query: string): [number, SearchResult] {
  const result = { slug: entry.slug, title: entry.title, group: entry.group };
  const title = entry.title.toLowerCase();
  if (title.startsWith(query)) return [0, result];
  if (title.includes(query)) return [1, result];
  const heading = entry.headings.find((candidate) => candidate.text.toLowerCase().includes(query));
  if (heading) return [2, { ...result, headingId: heading.id, headingText: heading.text }];
  if (entry.description.toLowerCase().includes(query)) return [3, result];
  return [unmatched, result];
}

export function searchEntries(
  entries: readonly SearchEntry[],
  query: string,
  limit = 8,
): SearchResult[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return entries
    .map((entry) => rank(entry, needle))
    .filter(([score]) => score < unmatched)
    .sort(([a], [b]) => a - b)
    .slice(0, limit)
    .map(([, result]) => result);
}
