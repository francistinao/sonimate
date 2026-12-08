import { animate } from 'sonimate';

const staggerSeconds = 0.04;

const enter = (index: number) => (node: HTMLLIElement) => {
  const controls = animate(
    node,
    { opacity: [0, 1], translate: ['0 8px', '0 0px'] },
    { transition: 'smooth', delay: index * staggerSeconds, sound: { start: 'tick' } },
  );
  return () => controls.stop();
};

export function CardList({ items }: { items: readonly string[] }) {
  return (
    <ul className="cards" data-testid="card-list">
      {items.map((item, index) => (
        <li key={item} ref={enter(index)} className="card">
          {item}
        </li>
      ))}
    </ul>
  );
}
