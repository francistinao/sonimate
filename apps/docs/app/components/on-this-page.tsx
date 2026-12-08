import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { headingId } from '../lib/heading-id.ts';

interface Heading {
  id: string;
  text: string;
}

export function OnThisPage({ slug }: { slug: string }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const { hash } = useLocation();
  useEffect(() => {
    const found = Array.from(document.querySelectorAll<HTMLHeadingElement>('article h2'), (h2) => {
      const text = h2.textContent ?? '';
      h2.id ||= headingId(text);
      return { id: h2.id, text };
    });
    setHeadings(slug ? found : []);
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [slug, hash]);
  if (headings.length < 2) return null;
  return (
    <nav aria-label="On this page" className="sticky top-20 text-[12.5px]">
      <p className="m-0 mb-2 font-semibold text-[11px] text-ink-faint">On this page</p>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {headings.map(({ id, text }) => (
          <li key={id}>
            <a href={`#${id}`} className="text-ink-soft hover:text-ink">
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
