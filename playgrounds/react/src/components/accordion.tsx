import { useIntent } from '@sonimate/react';
import { useState } from 'react';
import { usePlayground } from '../config/config-context.tsx';

interface Entry {
  question: string;
  answer: string;
}

function AccordionItem({ entry }: { entry: Entry }) {
  const { intentOptions } = usePlayground();
  const panel = useIntent<HTMLDivElement>('open', intentOptions);
  const [expanded, setExpanded] = useState(false);

  const toggle = () => {
    setExpanded(!expanded);
    void (expanded ? panel.hide() : panel.show());
  };

  return (
    <div className="accordion-item">
      <button type="button" aria-expanded={expanded} onClick={toggle}>
        {entry.question}
        <span className="chevron" aria-hidden="true">
          ›
        </span>
      </button>
      <div ref={panel} className="accordion-panel" hidden>
        {entry.answer}
      </div>
    </div>
  );
}

export function Accordion({ entries }: { entries: readonly Entry[] }) {
  return (
    <div className="accordion">
      {entries.map((entry) => (
        <AccordionItem key={entry.question} entry={entry} />
      ))}
    </div>
  );
}
