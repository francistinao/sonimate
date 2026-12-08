import { type ComponentType, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { GesturesPage, MotionWithSoundPage, SequencesPage } from './custom-animations.tsx';

const render = (Page: ComponentType) =>
  renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Page)));

describe('custom animation pages', () => {
  it('tell readers to start audio where only intents would do it for them', () => {
    for (const Page of [MotionWithSoundPage, SequencesPage, GesturesPage]) {
      expect(render(Page)).toContain('configureAudio()');
    }
  });

  it('send finger-driven sound to followLive, not the follow binding', () => {
    const html = render(MotionWithSoundPage);
    expect(html).not.toContain('under a\n        finger');
    expect(html).not.toMatch(/follow<\/code> suits motion you drive yourself/);
    expect(html).toContain('href="/docs/gestures"');
  });
});
