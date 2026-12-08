import {
  Children,
  cloneElement,
  createElement,
  Fragment,
  isValidElement,
  type Key,
  type ReactElement,
  type ReactNode,
  type Ref,
  useLayoutEffect,
  useReducer,
  useRef,
} from 'react';
import type { Keyframe, Transition } from 'sonimate';
import { enterElement, exitElement } from 'sonimate/presence';

type Values = Readonly<Record<string, Keyframe>>;

export interface PresenceProps {
  children?: ReactNode;
  enter?: Values;
  exit: Values;
  transition?: Transition;
}

type Child = ReactElement<{ ref?: Ref<Element> }>;

const keyOf = (element: Child): Key => element.key ?? '';

function assign(ref: Ref<Element> | undefined, node: Element | null): void {
  if (typeof ref === 'function') ref(node);
  else if (ref) ref.current = node;
}

const isStyled = (node: Element | undefined): node is HTMLElement | SVGElement =>
  node instanceof HTMLElement || node instanceof SVGElement;

export function Presence({ children, enter, exit, transition }: PresenceProps): ReactElement {
  const current = Children.toArray(children).filter((child): child is Child =>
    isValidElement<{ ref?: Ref<Element> }>(child),
  );
  const leaving = useRef(new Map<Key, Child>());
  const rendered = useRef<Child[]>([]);
  const nodes = useRef(new Map<Key, Element>());
  const exits = useRef(new Set<Key>());
  const mounted = useRef(false);
  const [, rerender] = useReducer((count: number) => count + 1, 0);
  const options = transition ? { transition } : {};

  const currentKeys = new Set(current.map(keyOf));
  const returned = [...leaving.current.keys()].filter((key) => currentKeys.has(key));
  for (const key of returned) leaving.current.delete(key);
  for (const element of rendered.current) {
    const key = keyOf(element);
    if (!currentKeys.has(key) && !leaving.current.has(key)) leaving.current.set(key, element);
  }
  const merged = [...current];
  rendered.current.forEach((element, index) => {
    if (leaving.current.get(keyOf(element)) === element) {
      merged.splice(Math.min(index, merged.length), 0, element);
    }
  });

  useLayoutEffect(() => {
    const before = new Set(rendered.current.map(keyOf));
    rendered.current = merged;
    for (const key of returned) {
      const node = nodes.current.get(key);
      exits.current.delete(key);
      if (!isStyled(node)) continue;
      const style = getComputedStyle(node);
      const from = Object.fromEntries(
        Object.keys(exit).map((name) => [name, style.getPropertyValue(name)]),
      );
      void enterElement(node, from, options);
    }
    for (const element of merged) {
      const key = keyOf(element);
      const node = nodes.current.get(key);
      if (leaving.current.has(key) && !exits.current.has(key)) {
        exits.current.add(key);
        const done = () => {
          if (leaving.current.get(key) !== element) return;
          leaving.current.delete(key);
          exits.current.delete(key);
          rendered.current = rendered.current.filter((entry) => keyOf(entry) !== key);
          rerender();
        };
        if (node) void exitElement(node, exit, options).then(done);
        else done();
      } else if (mounted.current && enter && !before.has(key) && isStyled(node)) {
        void enterElement(node, enter, options);
      }
    }
    mounted.current = true;
  });

  return createElement(
    Fragment,
    null,
    merged.map((element) => {
      const key = keyOf(element);
      const own = element.props.ref;
      return cloneElement(element, {
        ref: (node: Element | null) => {
          if (node) nodes.current.set(key, node);
          assign(own, node);
        },
      });
    }),
  );
}
