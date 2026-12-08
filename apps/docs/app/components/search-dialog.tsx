import { useIntent } from '@sonimate/react';
import { CornerDownLeft, Search } from 'lucide-react';
import { type KeyboardEvent, useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router';
import { opensSearch } from '../lib/opens-search.ts';
import { type SearchEntry, type SearchResult, searchEntries } from '../lib/search.ts';

const hrefOf = (result: SearchResult) =>
  `/docs/${result.slug}${result.headingId ? `#${result.headingId}` : ''}`;

export function SearchDialog() {
  const panel = useIntent<HTMLDialogElement>('open');
  const navigate = useNavigate();
  const listId = useId();
  const [entries, setEntries] = useState<readonly SearchEntry[] | null>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const results = entries ? searchEntries(entries, query) : [];

  const show = () => {
    setQuery('');
    setActive(0);
    void panel.show();
    if (!entries) {
      void import('../content/search-index.json').then((index) => setEntries(index.default));
    }
  };

  useEffect(() => {
    const listening = new AbortController();
    window.addEventListener(
      'keydown',
      (event) => {
        const target = event.target instanceof HTMLElement ? event.target : null;
        if (!opensSearch(event, target)) return;
        event.preventDefault();
        show();
      },
      { signal: listening.signal },
    );
    return () => listening.abort();
  });

  const go = (result: SearchResult | undefined) => {
    if (!result) return;
    void panel.hide();
    void navigate(hrefOf(result));
  };

  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current) => (current + step + results.length) % Math.max(1, results.length));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(results[active]);
    }
  };

  const optionId = (index: number) => `${listId}-${index}`;
  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label="Search docs"
        className="mr-1 flex h-7 items-center gap-2 rounded-[7px] bg-fill px-2 text-[12.5px] text-ink-soft hover:text-ink sm:w-44"
      >
        <Search size={14} aria-hidden />
        <span className="hidden sm:inline">Search docs</span>
        <kbd className="ml-auto hidden font-sans text-[11px] text-ink-faint sm:inline">⌘K</kbd>
      </button>
      <dialog
        ref={panel}
        aria-label="Search docs"
        className="search-dialog"
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) void panel.hide();
        }}
      >
        <div className="flex items-center gap-2.5 border-line border-b-[0.5px] px-4">
          <Search size={18} className="shrink-0 text-ink-faint" aria-hidden />
          <input
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={results[active] ? optionId(active) : undefined}
            aria-label="Search docs"
            placeholder="Search docs"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={keyDown}
            className="h-13 min-w-0 flex-1 bg-transparent text-[17px] text-ink outline-none placeholder:text-ink-faint"
          />
        </div>
        {query.trim() ? (
          <div id={listId} role="listbox" className="max-h-[50dvh] overflow-y-auto p-1.5">
            {results.map((result, index) => (
              <div
                key={hrefOf(result)}
                tabIndex={-1}
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                onPointerMove={() => setActive(index)}
                onClick={() => go(result)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') go(result);
                }}
                className="flex cursor-default items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] aria-selected:bg-accent aria-selected:text-white"
              >
                <span className="min-w-0 flex-1 truncate">
                  {result.title}
                  {result.headingText ? (
                    <span className="opacity-70"> · {result.headingText}</span>
                  ) : null}
                </span>
                <span className="shrink-0 text-[12px] opacity-60">{result.group}</span>
                {index === active ? <CornerDownLeft size={13} aria-hidden /> : null}
              </div>
            ))}
            {entries && results.length === 0 ? (
              <p className="m-0 px-3 py-6 text-center text-[13px] text-ink-faint">No results</p>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
