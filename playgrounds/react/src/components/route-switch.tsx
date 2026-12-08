import { type MouseEvent, useState } from 'react';
import { flushSync } from 'react-dom';
import { type PageStyle, viewTransition } from 'sonimate';
import { usePlayground } from '../config/config-context.tsx';

const pages = ['Overview', 'Activity', 'Settings'] as const;
const styles: readonly PageStyle[] = ['crossfade', 'push', 'pop', 'zoom', 'cover', 'reveal'];

const isPageStyle = (value: string): value is PageStyle =>
  (styles as readonly string[]).includes(value);

export function RouteSwitch() {
  const { config } = usePlayground();
  const [page, setPage] = useState(0);
  const [style, setStyle] = useState<PageStyle>('crossfade');

  const next = (event: MouseEvent<HTMLButtonElement>) => {
    const from = event.currentTarget;
    void viewTransition(() => flushSync(() => setPage((current) => (current + 1) % pages.length)), {
      style,
      from,
      motion: config.intent.motion,
      ...(config.intent.sound ? {} : { sound: false as const }),
    });
  };

  return (
    <div className="route">
      <label>
        Page style
        <select
          data-testid="route-style"
          value={style}
          onChange={(event) => {
            if (isPageStyle(event.target.value)) setStyle(event.target.value);
          }}
        >
          {styles.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <button type="button" className="button" data-testid="route-next" onClick={next}>
        Next page
      </button>
      <article className="route-page" data-testid="route-page">
        <h3>{pages[page]}</h3>
      </article>
    </div>
  );
}
