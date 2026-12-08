import type { Keyframe, Transition } from 'sonimate';
import { animate, predictDuration } from 'sonimate';
import { type EnterEffect, type ExitEffect, isEffect, runEffect } from 'sonimate/effects';
import { enterElement } from 'sonimate/presence';
import type { TransitionConfig } from 'svelte/transition';

type Values = Readonly<Record<string, Keyframe>>;

export type PresenceParams<E> = { values: Values; transition?: Transition } | E;

const isStyled = (node: Element): node is HTMLElement | SVGElement =>
  node instanceof HTMLElement || node instanceof SVGElement;

const durationOf = (transition: Transition | undefined): TransitionConfig => ({
  duration: predictDuration(transition ?? 'smooth') * 1000,
});

export function enter(node: Element, params: PresenceParams<EnterEffect>): TransitionConfig {
  if (!isStyled(node)) return {};
  if (isEffect(params)) {
    runEffect(node, params);
    return durationOf(params.transition);
  }
  const animation = params.transition ? { transition: params.transition } : {};
  if (Object.keys(params.values).length > 0) void enterElement(node, params.values, animation);
  return durationOf(params.transition);
}

export function exit(node: Element, params: PresenceParams<ExitEffect>): () => TransitionConfig {
  return () => {
    const { values } = params;
    const animation = params.transition ? { transition: params.transition } : {};
    const leaving =
      isEffect(params) && isStyled(node)
        ? runEffect(node, params)
        : animate(node, values, animation);
    const clear = () => {
      if (!isStyled(node)) return;
      for (const key of Object.keys(values)) node.style.removeProperty(key);
    };
    const reshown = new MutationObserver(() => {
      if (node.hasAttribute('inert')) return;
      reshown.disconnect();
      leaving.stop();
      clear();
    });
    reshown.observe(node, { attributes: true, attributeFilter: ['inert'] });
    void leaving.finished.then(() => {
      reshown.disconnect();
      clear();
    });
    return durationOf(params.transition);
  };
}
