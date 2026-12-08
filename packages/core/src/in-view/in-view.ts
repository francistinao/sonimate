export interface InViewOptions {
  root?: Element | Document | null;
  margin?: string;
  amount?: number | 'some' | 'all';
  once?: boolean;
}

type OnEnter = (entry: IntersectionObserverEntry) => void | (() => void);

export function inView(
  elements: Element | Iterable<Element>,
  onEnter: OnEnter,
  options: InViewOptions = {},
): () => void {
  const once = options.once ?? true;
  const amount = options.amount ?? 'some';
  const leaves = new Map<Element, () => void>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          if (leaves.has(entry.target)) continue;
          const leave = onEnter(entry);
          if (once) observer.unobserve(entry.target);
          else leaves.set(entry.target, leave ?? (() => {}));
        } else {
          leaves.get(entry.target)?.();
          leaves.delete(entry.target);
        }
      }
    },
    {
      root: options.root ?? null,
      rootMargin: options.margin ?? '0px',
      threshold: amount === 'some' ? 0 : amount === 'all' ? 1 : amount,
    },
  );
  const list = elements instanceof Element ? [elements] : [...elements];
  for (const element of list) observer.observe(element);
  return () => observer.disconnect();
}
