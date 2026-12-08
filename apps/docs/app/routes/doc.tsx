import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { OnThisPage } from '../components/on-this-page.tsx';
import { OptionsTable } from '../components/options-table.tsx';
import { DemoWorkbench } from '../components/playground-sheet.tsx';
import { Sidebar } from '../components/sidebar.tsx';
import { MadeBy, SiteFooter } from '../components/site-footer.tsx';
import { TopBar } from '../components/top-bar.tsx';
import { optionTables } from '../content/options.ts';
import { topicBySlug, topics } from '../content/topics.tsx';
import { demoById } from '../demos/index.ts';
import type { Route } from './+types/doc';
import { NotFound } from './not-found.tsx';

export const meta = ({ params }: Route.MetaArgs) => {
  const topic = topicBySlug(params.slug);
  return topic
    ? [{ title: `${topic.title} · Sonimate` }, { name: 'description', content: topic.description }]
    : [{ title: 'Sonimate' }];
};

const sideBySide = 'mx-auto flex max-w-[1200px]';

export default function DocPage({ params }: Route.ComponentProps) {
  const topic = topicBySlug(params.slug);
  const drawer = useRef<HTMLDialogElement>(null);
  if (!topic) return <NotFound />;
  const index = topics.indexOf(topic);
  const previous = topics[index - 1];
  const next = topics[index + 1];
  const demo = topic.demoId ? demoById(topic.demoId) : undefined;
  const options = optionTables[topic.slug];
  const { Body } = topic;

  return (
    <>
      <TopBar onMenu={() => drawer.current?.showModal()} />
      <div className={sideBySide}>
        <aside className="sticky top-12 hidden h-[calc(100dvh-3rem)] w-60 shrink-0 overflow-y-auto material border-line border-r-[0.5px] lg:block">
          <Sidebar />
          <MadeBy className="px-5 pb-6" />
        </aside>
        <main className="min-w-0 flex-1 px-5 pt-10 pb-20 sm:px-10">
          <article className="mx-auto max-w-[760px]">
            <h1 className="m-0 font-bold text-[34px] tracking-tight">{topic.title}</h1>
            <p className="m-0 mt-2 mb-8 text-[17px] text-ink-soft leading-relaxed">
              {topic.description}
            </p>

            {demo ? (
              <section className="mb-10">
                <DemoWorkbench key={demo.id} demo={demo} />
              </section>
            ) : null}

            {options ? (
              <section className="mb-10">
                <h2 className="m-0 mb-3 font-semibold text-[20px] tracking-tight">Options</h2>
                <OptionsTable rows={options} />
              </section>
            ) : null}

            {Body ? <Body /> : null}

            <nav className="mt-14 grid gap-3 sm:grid-cols-2" aria-label="Pager">
              {previous ? (
                <Link
                  to={`/docs/${previous.slug}`}
                  className="rounded-xl p-4 shadow-[var(--shadow-raised)] hover:bg-surface"
                >
                  <span className="text-[12px] text-ink-soft">Previous</span>
                  <span className="flex items-center gap-1 text-[15px] text-accent">
                    <ChevronLeft size={15} aria-hidden />
                    {previous.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link
                  to={`/docs/${next.slug}`}
                  className="rounded-xl p-4 text-right shadow-[var(--shadow-raised)] hover:bg-surface"
                >
                  <span className="text-[12px] text-ink-soft">Next</span>
                  <span className="flex items-center justify-end gap-1 text-[15px] text-accent">
                    {next.title}
                    <ChevronRight size={15} aria-hidden />
                  </span>
                </Link>
              ) : null}
            </nav>
          </article>
        </main>
        <aside className="hidden w-48 shrink-0 pt-12 pr-6 xl:block">
          <OnThisPage slug={topic.slug} />
        </aside>
      </div>
      <SiteFooter />
      <dialog
        ref={drawer}
        aria-label="Docs navigation"
        className="m-0 h-dvh max-h-none w-72 border-0 bg-page p-0 text-ink backdrop:bg-black/30"
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) drawer.current?.close();
        }}
      >
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => drawer.current?.close()}
          className="absolute top-3 right-3 grid size-7 place-items-center rounded-full bg-fill text-ink-soft"
        >
          <X size={15} aria-hidden />
        </button>
        <Sidebar onNavigate={() => drawer.current?.close()} />
      </dialog>
    </>
  );
}
