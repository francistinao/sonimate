export interface Rest {
  scale: number;
  translate: string;
}

const resting = new WeakMap<Element, Rest>();
const initial: Rest = { scale: 1, translate: '0px 0px' };

export const restOf = (element: Element): Rest => resting.get(element) ?? initial;

export function setRest(element: Element, rest: Partial<Rest>): void {
  resting.set(element, { ...restOf(element), ...rest });
}
