import { useIntent } from '@sonimate/react';
import { usePlayground } from '../config/config-context.tsx';

const actions = ['Rename', 'Duplicate', 'Move to…', 'Delete'];

function MenuItem({ label, onSelect }: { label: string; onSelect(): void }) {
  const { intentOptions } = usePlayground();
  return (
    <button
      ref={useIntent<HTMLButtonElement>('press', intentOptions)}
      type="button"
      role="menuitem"
      className="menu-item"
      onClick={onSelect}
    >
      {label}
    </button>
  );
}

export function PopoverMenu() {
  const { intentOptions } = usePlayground();
  const menu = useIntent<HTMLDivElement>('open', intentOptions);

  return (
    <div className="popover-wrap">
      <button type="button" className="button" popoverTarget="file-menu">
        File actions
      </button>
      <div ref={menu} id="file-menu" popover="auto" role="menu" className="menu">
        {actions.map((action) => (
          <MenuItem key={action} label={action} onSelect={() => void menu.hide()} />
        ))}
      </div>
    </div>
  );
}
