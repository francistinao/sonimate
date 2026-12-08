import {
  children,
  createEffect,
  createMemo,
  createSignal,
  type Element as SolidElement,
} from 'solid-js';
import type { Keyframe, Transition } from 'sonimate';
import { type EnterEffect, type ExitEffect, isEffect, runEffect } from 'sonimate/effects';
import { enterElement, exitElement } from 'sonimate/presence';

type Values = Readonly<Record<string, Keyframe>>;

export interface PresenceProps {
  children?: SolidElement;
  enter?: Values | EnterEffect;
  exit: Values | ExitEffect;
  transition?: Transition;
}

const isStyled = (node: Element): node is HTMLElement | SVGElement =>
  node instanceof HTMLElement || node instanceof SVGElement;

function merge(previous: readonly Element[], current: readonly Element[]): Element[] {
  const live = new Set(current);
  const merged = [...current];
  previous.forEach((element, index) => {
    if (!live.has(element)) merged.splice(Math.min(index, merged.length), 0, element);
  });
  return merged;
}

export function Presence(props: PresenceProps): SolidElement {
  const resolved = children(() => props.children);
  const current = createMemo(() =>
    resolved.toArray().filter((node): node is Element => node instanceof Element),
  );
  const done = new Set<Element>();
  const exiting = new Set<Element>();
  const [version, setVersion] = createSignal(0);
  const rendered = createMemo<Element[]>((previous) => {
    version();
    const kept = (previous ?? []).filter((element) => !done.has(element));
    done.clear();
    return merge(kept, current());
  });
  let mounted = false;

  const animation = () => (props.transition ? { transition: props.transition } : {});

  const leave = (element: Element) => {
    exiting.add(element);
    const { exit } = props;
    const finish = () => {
      exiting.delete(element);
      done.add(element);
      setVersion((count) => count + 1);
    };
    if (isEffect(exit) && isStyled(element))
      void runEffect(element, exit, animation()).finished.then(finish);
    else if (!isEffect(exit)) void exitElement(element, exit, animation()).then(finish, finish);
    else finish();
  };

  const arrive = (element: Element) => {
    const { enter } = props;
    if (!enter || !isStyled(element)) return;
    if (isEffect(enter)) runEffect(element, enter, animation());
    else void enterElement(element, enter, animation());
  };

  createEffect(
    () => ({ live: current(), all: rendered() }),
    ({ live, all }, previous) => {
      const present = new Set(live);
      const before = new Set(previous?.all ?? []);
      for (const element of all) {
        if (!present.has(element)) {
          if (!exiting.has(element)) leave(element);
        } else if (mounted && !before.has(element)) arrive(element);
      }
      mounted = true;
    },
  );

  return rendered as unknown as SolidElement;
}
