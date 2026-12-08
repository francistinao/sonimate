import { useIntent } from '@sonimate/react';

export function CardList({ items }: { items: readonly string[] }) {
  const list = useIntent<HTMLUListElement>('enter');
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
