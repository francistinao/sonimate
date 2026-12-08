import { useIntent } from '@sonimate/react';
import { usePlayground } from '../config/config-context.tsx';
import { type Glyph, glyphs } from '../glyphs.ts';

function IconButton({ glyph }: { glyph: Glyph }) {
  const { intentOptions, config } = usePlayground();
  const button = useIntent<HTMLButtonElement>('icon', {
    ...intentOptions,
    choreography: glyph.choreography,
    trigger: config.icon.trigger,
  });
  return (
    <button
      ref={button}
      type="button"
      className="icon-button"
      aria-label={glyph.label}
      data-testid={`icon-${glyph.label}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {Object.entries(glyph.parts).map(([part, paths]) => (
          <g key={part} data-part={part}>
            {paths.map((path) => (
              <path key={path} d={path} />
            ))}
          </g>
        ))}
      </svg>
    </button>
  );
}

export function IconRow() {
  return (
    <div className="icon-row">
      {glyphs.map((glyph) => (
        <IconButton key={glyph.label} glyph={glyph} />
      ))}
    </div>
  );
}
