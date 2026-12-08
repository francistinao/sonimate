export function CardList({ items }: { items: readonly string[] }) {
  return (
    <ul className="cards" data-testid="card-list">
      {items.map((item) => (
        <li key={item} className="card">
          {item}
        </li>
      ))}
    </ul>
  );
}
