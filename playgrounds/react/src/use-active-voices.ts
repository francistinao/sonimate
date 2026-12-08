import { type RefCallback, useCallback } from 'react';
import { configureAudio } from 'sonimate';

export function useActiveVoices(): RefCallback<HTMLElement> {
  return useCallback((node: HTMLElement) => {
    const engine = configureAudio();
    let frame = 0;
    const update = () => {
      node.setAttribute('data-active-voices', String(engine.activeVoices));
      frame = requestAnimationFrame(update);
    };
    update();
    return () => cancelAnimationFrame(frame);
  }, []);
}
