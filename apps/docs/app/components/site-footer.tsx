import { Link } from 'react-router';
import { GitHubMark } from './github-mark.tsx';

export function MadeBy({ className = '' }: { className?: string }) {
  return (
    <p className={`m-0 text-[12px] text-ink-faint ${className}`}>
      Made by <span className="font-medium text-ink-soft">Francis Tin-ao</span>
    </p>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-line border-t">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-3 px-6 py-8 text-[12.5px]">
        <span className="font-semibold text-[14px] text-ink">Sonimate</span>
        <Link to="/docs/introduction" className="text-ink-soft hover:text-ink">
          Docs
        </Link>
        <Link to="/docs/installation" className="text-ink-soft hover:text-ink">
          Installation
        </Link>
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
    </footer>
  );
}
