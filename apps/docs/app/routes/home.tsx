import { useIntent } from '@sonimate/react';
import { ArrowRight, AudioLines, Feather, Layers } from 'lucide-react';
import { Link } from 'react-router';
import { DemoTile } from '../components/demo-tile.tsx';
import { HeroWindow } from '../components/hero-window.tsx';
import { InstallCommand } from '../components/install-command.tsx';
import { PlaygroundSheet } from '../components/playground-sheet.tsx';
import { SiteFooter } from '../components/site-footer.tsx';
import { TopBar } from '../components/top-bar.tsx';
import { demos } from '../demos/index.ts';

export const meta = () => [
  { title: 'Sonimate: motion and sound for every interaction' },
  {
    name: 'description',
    content:
      'Headless motion and generated interface sounds for React, Vue, Svelte, Solid and plain HTML. One line per element.',
  },
];

const reasons = [
  {
    icon: Feather,
    tint: '#0a84ff',
    title: 'It feels native.',
    text: 'Interruptible springs, momentum and rubber-band edges, tuned like macOS. Buttons feel pressed and sheets feel weighted.',
  },
  {
    icon: AudioLines,
    tint: '#ff9500',
    title: 'It sounds considered.',
    text: 'Taps, ticks, swooshes and whooshes are generated in code and timed to the motion. No audio files, nothing to download.',
  },
  {
    icon: Layers,
    tint: '#34c759',
    title: 'It stays out of your way.',
    text: 'No components and no styles. Add it to the markup and design system you already have, or keep framer-motion and add only the sound.',
  },
] as const;

const wideTiles = new Set(['effects', 'page-transitions']);
const frameworks = [
  'React 19',
  'Vue 3.5',
  'Svelte 5',
  'Solid 2',
  'Plain HTML',
  'Laravel Blade',
  'Inertia',
  'Any bundler',
];

function HeroButton() {
  const ref = useIntent<HTMLAnchorElement>('press', { transition: 'bouncy' });
  return (
    <Link
      ref={ref}
      to="/docs/quick-start"
      className="mac-button rounded-full! px-5! py-2.5! text-[15px]!"
    >
      Get started
    </Link>
  );
}

function BeforeAfter() {
  const after = useIntent<HTMLButtonElement>('press');
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <div className="flex items-center justify-between gap-4 rounded-[22px] bg-surface p-5">
        <div>
          <p className="m-0 font-semibold text-[15px]">Before</p>
          <p className="m-0 text-[13px] text-ink-soft">A button that changes colour.</p>
        </div>
        <button type="button" className="mac-button active:brightness-90">
          Save
        </button>
      </div>
      <div className="flex items-center justify-between gap-4 rounded-[22px] bg-accent-soft p-5">
        <div>
          <p className="m-0 font-semibold text-[15px]">After</p>
          <p className="m-0 text-[13px] text-ink-soft">
            <code className="font-mono text-[12px]">press(button)</code>: it dips, springs back and
            clicks.
          </p>
        </div>
        <button ref={after} type="button" className="mac-button">
          Save
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <TopBar />
      <main>
        <section className="mx-auto max-w-[980px] px-6 pt-24 pb-8 text-center sm:pt-32">
          <p className="m-0 mb-3 font-semibold text-[17px] text-accent">Sonimate</p>
          <h1 className="m-0 font-bold text-[44px] leading-[1.05] tracking-[-0.03em] sm:text-[72px]">
            Every interaction,
            <br />
            felt and heard.
          </h1>
          <p className="mx-auto mt-6 mb-0 max-w-[620px] text-[19px] text-ink-soft leading-snug sm:text-[21px]">
            Headless motion and generated sound for React, Vue, Svelte, Solid and plain HTML.
            Springs, gestures and tiny interface sounds that move together, in one line per element.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <HeroButton />
            <a
              href="#try"
              className="inline-flex items-center gap-1 text-[15px] text-accent hover:underline"
            >
              Try it below
              <ArrowRight size={15} aria-hidden />
            </a>
          </div>
          <div className="mt-8">
            <InstallCommand command="pnpm add sonimate" />
          </div>
          <div className="mx-auto mt-16 max-w-[760px]">
            <HeroWindow />
            <p className="mt-4 mb-0 text-[13px] text-ink-faint">
              This window is live. Flip a switch, swipe the draft, press Save.
            </p>
          </div>
          <ul className="mx-auto mt-12 mb-0 flex list-none flex-wrap items-center justify-center gap-2 p-0 text-[13px] text-ink-soft">
            {frameworks.map((name) => (
              <li key={name} className="rounded-full bg-surface px-3.5 py-1.5">
                {name}
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-[1200px] px-6 py-16">
          <h2 className="m-0 text-center font-bold text-[34px] tracking-tight sm:text-[44px]">
            Why your app feels better with it.
          </h2>
          <p className="mx-auto mt-3 mb-10 max-w-xl text-center text-[17px] text-ink-soft">
            Feedback people can feel and hear, without rebuilding your UI.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            {reasons.map(({ icon: Icon, tint, title, text }) => (
              <div key={title} className="rounded-[22px] bg-surface p-6">
                <span
                  className="mb-4 grid size-10 place-items-center rounded-xl text-white"
                  style={{ background: tint }}
                >
                  <Icon size={20} aria-hidden />
                </span>
                <p className="m-0 font-semibold text-[19px] tracking-tight">{title}</p>
                <p className="m-0 mt-2 text-[15px] text-ink-soft leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
          <BeforeAfter />
        </section>

        <section id="try" className="mx-auto max-w-[1200px] scroll-mt-16 px-6 py-16">
          <h2 className="m-0 text-center font-bold text-[34px] tracking-tight sm:text-[44px]">
            Try it.
          </h2>
          <p className="mx-auto mt-3 mb-10 max-w-xl text-center text-[17px] text-ink-soft">
            Change an option and the code below it changes with it. Turn your sound on.
          </p>
          <div className="grid gap-4 lg:grid-cols-3">
            {demos.map((demo) => (
              <DemoTile key={demo.id} demo={demo} wide={wideTiles.has(demo.id)} />
            ))}
          </div>
        </section>

        <section className="bg-surface px-6 py-20 text-center">
          <h2 className="m-0 font-bold text-[32px] tracking-tight">Ready when you are.</h2>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <InstallCommand command="pnpm add sonimate @sonimate/react" />
            <Link to="/docs/introduction" className="mac-button rounded-full! px-5! py-2.5!">
              Read the docs
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
      <PlaygroundSheet />
    </>
  );
}
