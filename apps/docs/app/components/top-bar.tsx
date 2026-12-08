import { Menu, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { Link, NavLink } from 'react-router';
import { play } from 'sonimate';
import { paletteNames, setPalette, usePalette } from '../lib/palette.ts';
import { setMuted, useMuted } from '../lib/sound.ts';
import { setTheme, useTheme } from '../lib/theme.ts';
import { GitHubMark } from './github-mark.tsx';
import { SearchDialog } from './search-dialog.tsx';
import { SonimateMark } from './sonimate-mark.tsx';

const links = [
  { to: '/#try', label: 'Playground' },
  { to: '/docs/introduction', label: 'Docs' },
  { to: '/docs/effects', label: 'Effects' },
  { to: '/docs/sounds', label: 'Sounds' },
] as const;

const iconButton =
  'grid size-8 place-items-center rounded-lg text-ink-soft hover:bg-fill hover:text-ink';

export function TopBar({ onMenu }: { onMenu?(): void }) {
  const muted = useMuted();
  const theme = useTheme();
  const palette = usePalette();
  return (
    <header className="sticky top-0 z-40 border-line border-b bg-[color-mix(in_srgb,var(--page)_72%,transparent)] backdrop-blur-xl backdrop-saturate-150">
      <nav className="mx-auto flex h-12 max-w-[1200px] items-center gap-1 px-4 text-[13px]">
        {onMenu ? (
          <button
            type="button"
            onClick={onMenu}
            aria-label="Open navigation"
            className={`${iconButton} lg:hidden`}
          >
            <Menu size={17} aria-hidden />
          </button>
        ) : null}
        <Link
          to="/"
          className="mr-4 flex items-center gap-2 font-semibold text-[15px] text-ink tracking-tight"
        >
          <SonimateMark size={20} />
          Sonimate
        </Link>
        <div className="hidden items-center gap-1 sm:flex">
          {links.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className={({ isActive }) =>
                `rounded-md px-2.5 py-1 ${isActive && link.to !== '/#try' ? 'text-ink' : 'text-ink-soft hover:text-ink'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-0.5">
          <SearchDialog />
          <fieldset className="mr-1.5 hidden min-[400px]:flex rounded-[7px] bg-fill p-0.5 text-[12px]">
            <legend className="sr-only">Sound palette</legend>
            {paletteNames.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={palette === name}
                onClick={() => {
                  setPalette(name);
                  play('tap');
                }}
                className={`rounded-[5px] px-2 py-0.5 capitalize ${palette === name ? 'bg-raised text-ink shadow-[var(--shadow-raised)]' : 'text-ink-soft hover:text-ink'}`}
              >
                {name}
              </button>
            ))}
          </fieldset>
          <button
            type="button"
            className={iconButton}
            onClick={() => {
              if (muted) {
                setMuted(false);
                play('toggleOn');
              } else {
                play('toggleOff');
                setMuted(true);
              }
            }}
            aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
            aria-pressed={!muted}
          >
            {muted ? <VolumeX size={17} aria-hidden /> : <Volume2 size={17} aria-hidden />}
          </button>
          <button
            type="button"
            className={iconButton}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Use light appearance' : 'Use dark appearance'}
          >
            {theme === 'dark' ? <Sun size={17} aria-hidden /> : <Moon size={17} aria-hidden />}
          </button>
          <a
            href="https://github.com/francistinao/sonimate"
            className={iconButton}
            aria-label="GitHub"
          >
            <GitHubMark size={16} />
          </a>
        </div>
      </nav>
    </header>
  );
}
