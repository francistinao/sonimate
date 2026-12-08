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
import { type EnterEffect, type ExitEffect, isEffect, runEffect } from 'sonimate/effects';
import { enterElement, exitElement } from 'sonimate/presence';

type Values = Readonly<Record<string, Keyframe>>;

export interface PresenceProps {
  children?: ReactNode;
  enter?: Values | EnterEffect;
  exit: Values | ExitEffect;
  transition?: Transition;
}

type Child = ReactElement<{ ref?: Ref<Element> }>;
type Wrapper = (node: Element | null) => (() => void) | undefined;

const keyOf = (element: Child): Key => element.key ?? '';

const isStyled = (node: Element | undefined): node is HTMLElement | SVGElement =>
  node instanceof HTMLElement || node instanceof SVGElement;

function attach(ref: Ref<Element> | undefined, node: Element): () => void {
  if (typeof ref === 'function') {
    const cleanup = ref(node);
    return typeof cleanup === 'function' ? cleanup : () => ref(null);
  }
  if (!ref) return () => {};
  ref.current = node;
  return () => {
    ref.current = null;
  };
}

function merge(previous: readonly Child[], current: readonly Child[]): Child[] {
  const keys = new Set(current.map(keyOf));
  const merged = [...current];
  previous.forEach((element, index) => {
    if (!keys.has(keyOf(element))) merged.splice(Math.min(index, merged.length), 0, element);
  });
  return merged;
}

export function Presence({ children, enter, exit, transition }: PresenceProps): ReactElement {
  const current = Children.toArray(children).filter((child): child is Child =>
    isValidElement<{ ref?: Ref<Element> }>(child),
  );
  const committed = useRef<Child[]>([]);
  const latestKeys = useRef(new Set<Key>());
  const exiting = useRef(new Map<Key, object>());
  const nodes = useRef(new Map<Key, Element>());
  const wrappers = useRef(new Map<Key, { own: Ref<Element> | undefined; wrapper: Wrapper }>());
  const mounted = useRef(false);
  const [, rerender] = useReducer((count: number) => count + 1, 0);

  const currentKeys = new Set(current.map(keyOf));
  const merged = merge(committed.current, current);

  useLayoutEffect(() => {
    const before = new Set(committed.current.map(keyOf));
    committed.current = merged;
    latestKeys.current = currentKeys;
    const options = transition ? { transition } : {};
    for (const element of merged) {
      const key = keyOf(element);
      const node = nodes.current.get(key);
      if (!currentKeys.has(key)) {
        if (exiting.current.has(key)) continue;
        const token = {};
        exiting.current.set(key, token);
        const finish = () => {
          if (exiting.current.get(key) !== token || latestKeys.current.has(key)) return;
          exiting.current.delete(key);
          wrappers.current.delete(key);
          committed.current = committed.current.filter((entry) => keyOf(entry) !== key);
          rerender();
        };
        if (isEffect(exit) && isStyled(node))
          void runEffect(node, exit, options).finished.then(finish);
        else if (node && !isEffect(exit))
          void exitElement(node, exit, options).then(finish, finish);
        else finish();
      } else if (exiting.current.has(key)) {
        exiting.current.delete(key);
        if (!isStyled(node)) continue;
        const style = getComputedStyle(node);
        const from = Object.fromEntries(
          Object.keys(isEffect(exit) ? exit.values : exit).map((name) => [
            name,
            style.getPropertyValue(name),
          ]),
        );
        void enterElement(node, from, options);
      } else if (mounted.current && enter && !before.has(key) && isStyled(node)) {
        if (isEffect(enter)) runEffect(node, enter, options);
        else void enterElement(node, enter, options);
      }
    }
    mounted.current = true;
  });

  const refFor = (key: Key, own: Ref<Element> | undefined): Wrapper => {
    const cached = wrappers.current.get(key);
    if (cached && cached.own === own) return cached.wrapper;
    const wrapper: Wrapper = (node) => {
      if (!node) return undefined;
      nodes.current.set(key, node);
      const release = attach(own, node);
      return () => {
        if (nodes.current.get(key) === node) nodes.current.delete(key);
        release();
      };
    };
    wrappers.current.set(key, { own, wrapper });
    return wrapper;
  };

  return createElement(
    Fragment,
    null,
    merged.map((element) =>
      cloneElement(element, { ref: refFor(keyOf(element), element.props.ref) }),
    ),
  );
}
