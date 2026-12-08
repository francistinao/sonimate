import { NavLink } from 'react-router';
import { topicGroups } from '../content/topics.tsx';

export function Sidebar({ onNavigate }: { onNavigate?(): void }) {
  return (
    <nav aria-label="Docs" className="flex flex-col gap-4 px-3 py-5 text-[13px]">
      {topicGroups.map((group) => (
        <div key={group.title}>
          <p className="m-0 px-2 pb-1 font-semibold text-[11px] text-ink-faint">{group.title}</p>
          <ul className="m-0 flex list-none flex-col gap-px p-0">
            {group.topics.map(({ slug, title, icon: Icon, tint }) => (
              <li key={slug}>
                <NavLink
                  to={`/docs/${slug}`}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `group flex items-center gap-2.5 rounded-lg px-2 py-1.5 ${isActive ? 'bg-accent text-white' : 'text-ink hover:bg-fill'}`
                  }
                >
                  <span
                    className="grid size-5 shrink-0 place-items-center rounded-[5px] text-white group-aria-[current=page]:bg-white/25!"
                    style={{ background: tint }}
                  >
                    <Icon size={12} strokeWidth={2.25} aria-hidden />
                  </span>
                  {title}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
