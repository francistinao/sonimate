import { useIntent } from '@sonimate/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { CodeBlock } from '../components/code-block.tsx';
import { DemoTile } from '../components/demo-tile.tsx';
import { HeroWindow } from '../components/hero-window.tsx';
import { InstallCommand } from '../components/install-command.tsx';
import { PlaygroundSheet } from '../components/playground-sheet.tsx';
import { SiteFooter } from '../components/site-footer.tsx';
import { TopBar } from '../components/top-bar.tsx';
import { demos } from '../demos/index.ts';
import { soundsDemo } from '../demos/sounds.tsx';

export const meta = () => [
  { title: 'Sonimate: motion and sound for every interaction' },
  {
    name: 'description',
    content:
      'Headless motion and generated interface sounds for React, Vue, Svelte, Solid and plain HTML. One line per element.',
  },
];

const wideTiles = new Set(['effects', 'page-transitions']);
const tiles = demos.filter((demo) => demo !== soundsDemo);

const ways = [
  {
    title: 'Intents',
    text: 'Name the interaction. Motion and sound come with it.',
    code: `const ref = useIntent('press');

<button ref={ref}>Save changes</button>`,
    to: '/docs/press',
    link: 'Start with Press',
  },
  {
    title: 'Custom animations',
    text: 'Animate anything, and bind sounds to moments in the motion.',
    code: `animate(card, { scale: [1, 1.04, 1] }, {
  sound: { start: 'tap', settle: 'release' },
});`,
    to: '/docs/motion-with-sound',
    link: 'Animate your own',
  },
] as const;

function GetStarted() {
  const ref = useIntent<HTMLAnchorElement>('press', { transition: 'bouncy' });
  return (
    <Link ref={ref} to="/docs/quick-start" className="mac-button px-5! py-2.5! text-[15px]!">
      Get started
    </Link>
  );
}

function SectionHeading({ title, text }: { title: string; text: string }) {
  return (
    <header className="mb-8">
      <h2 className="m-0 font-bold text-[28px] tracking-tight sm:text-[34px]">{title}</h2>
      <p className="m-0 mt-2 max-w-xl text-[17px] text-ink-soft">{text}</p>
    </header>
  );
}

export default function Home() {
  return (
    <>
      <TopBar />
      <main>
        <section className="mx-auto max-w-[980px] px-6 pt-20 pb-12 text-center sm:pt-28">
          <h1 className="m-0 font-bold text-[42px] leading-[1.05] tracking-[-0.03em] sm:text-[64px]">
            Every interaction,
            <br />
            felt and heard.
          </h1>
          <p className="mx-auto mt-5 mb-0 max-w-[600px] text-[18px] text-ink-soft leading-snug sm:text-[20px]">
            Headless motion and generated sound. Use an intent in one line, or animate anything with
            sound bound to the motion.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <GetStarted />
            <InstallCommand command="pnpm add sonimate" />
          </div>
          <div className="mx-auto mt-14 max-w-[760px]">
            <HeroWindow />
            <p className="mt-4 mb-0 text-[13px] text-ink-faint">
              This window is live. Flip a switch, swipe the draft, press Save.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-[1100px] px-6 py-14">
          <SectionHeading
            title="Two ways to use it"
            text="Start with an intent. Reach for animate when you want your own motion."
          />
          <div className="grid gap-4 md:grid-cols-2">
            {ways.map((way) => (
              <article
                key={way.title}
                className="flex min-w-0 flex-col gap-4 rounded-2xl bg-surface p-5 sm:p-6"
              >
                <div>
                  <h3 className="m-0 font-semibold text-[19px] tracking-tight">{way.title}</h3>
                  <p className="m-0 mt-1 text-[14px] text-ink-soft">{way.text}</p>
                </div>
                <CodeBlock code={way.code} language="tsx" />
                <Link
                  to={way.to}
                  className="mt-auto inline-flex items-center gap-1 self-start text-[14px] text-accent hover:underline"
                >
                  {way.link}
                  <ArrowRight size={14} aria-hidden />
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section id="try" className="mx-auto max-w-[1200px] scroll-mt-16 px-6 py-14">
          <SectionHeading
            title="Live demos"
            text="Each one is a small docs page. Change an option and its code follows."
          />
          <div className="grid gap-4 lg:grid-cols-3">
            {tiles.map((demo) => (
              <DemoTile key={demo.id} demo={demo} wide={wideTiles.has(demo.id)} />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1100px] px-6 py-14">
          <SectionHeading
            title="Sounds"
            text="Every cue is generated in code. Switch palettes and play them here."
          />
          <DemoTile demo={soundsDemo} />
        </section>
      </main>
      <SiteFooter />
      <PlaygroundSheet />
    </>
  );
}
