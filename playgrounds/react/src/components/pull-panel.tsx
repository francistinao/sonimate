import { useIntent } from '@sonimate/react';
import { useState } from 'react';
import { usePlayground } from '../config/config-context.tsx';

const refreshMs = 800;
const rows = ['Design sync', 'Standup notes', 'Release checklist', 'Retro'];

export function PullPanel() {
  const { config } = usePlayground();
  const [refreshedAt, setRefreshedAt] = useState<string | null>(null);
  const panel = useIntent<HTMLDivElement>('pull', {
    onRefresh: () =>
      new Promise<void>((resolve) => setTimeout(resolve, refreshMs)).then(() =>
        setRefreshedAt(new Date().toLocaleTimeString()),
      ),
    ...(config.intent.sound ? {} : { sound: false }),
  });
  return (
    <div ref={panel} className="pull-panel" data-testid="pull-panel">
      <ul>
        <li data-testid="refreshed-at">
          {refreshedAt ? `Refreshed at ${refreshedAt}` : 'Not refreshed yet'}
        </li>
        {rows.map((row) => (
          <li key={row}>{row}</li>
        ))}
      </ul>
    </div>
  );
}
