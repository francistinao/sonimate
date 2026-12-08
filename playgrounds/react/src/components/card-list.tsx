import { useIntent } from '@sonimate/react';
import { usePlayground } from '../config/config-context.tsx';

export function CardList({ items }: { items: readonly string[] }) {
  const { intentOptions, config } = usePlayground();
  const list = useIntent<HTMLUListElement>('enter', {
    ...intentOptions,
    stagger: config.enter.stagger,
  });
  return (
    <ul ref={list} className="cards" data-testid="card-list">
      {items.map((item) => (
        <li key={item} className="card">
          {item}
        </li>
      ))}
    </ul>
  );
}
