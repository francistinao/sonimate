import { Link } from 'react-router';
import { footerColumns } from '../content/site-links.ts';
import { GitHubMark } from './github-mark.tsx';
import { SonimateMark } from './sonimate-mark.tsx';

export function MadeBy({ className = '' }: { className?: string }) {
  return (
    <p className={`m-0 text-[12px] text-ink-faint ${className}`}>
      Made by <span className="font-medium text-ink-soft">Francis Tin-ao</span>
    </p>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-line border-t-[0.5px] bg-surface">
      <div className="mx-auto max-w-[1200px] px-6 py-12">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="m-0 mb-3 font-semibold text-[12px] text-ink">{column.title}</p>
              <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[13px]">
                {column.links.map((link) => (
                  <li key={link.to}>
                    {link.to.startsWith('https://') ? (
                      <a href={link.to} className="text-ink-soft hover:text-ink">
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.to} className="text-ink-soft hover:text-ink">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-line border-t-[0.5px] pt-6 text-[12.5px]">
          <span className="flex items-center gap-1.5 font-semibold text-[14px] text-ink">
            <SonimateMark size={16} />
            Sonimate
          </span>
          <a
            href="https://github.com/francistinao/sonimate"
            className="flex items-center gap-1.5 text-ink-soft hover:text-ink"
          >
            <GitHubMark size={13} />
            GitHub
          </a>
          <span className="text-ink-faint">MIT licensed</span>
          <MadeBy className="sm:ml-auto" />
        </div>
      </div>
    </footer>
  );
}
