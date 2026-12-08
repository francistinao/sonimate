import { useState } from 'react';
import { flushSync } from 'react-dom';
import { viewTransition } from 'sonimate';

const pages = ['Overview', 'Activity', 'Settings'] as const;

export function RouteSwitch() {
  const [page, setPage] = useState(0);

  const next = () => {
    void viewTransition(() => flushSync(() => setPage((current) => (current + 1) % pages.length)));
  };

  return (
    <div className="route">
      <button type="button" className="button" data-testid="route-next" onClick={next}>
        Next page
      </button>
      <article className="route-page" data-testid="route-page">
        <h3>{pages[page]}</h3>
      </article>
    </div>
  );
}
