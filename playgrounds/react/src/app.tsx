import type { ReactNode } from 'react';
import { Accordion } from './components/accordion.tsx';
import { CardList } from './components/card-list.tsx';
import { CardStack } from './components/card-stack.tsx';
import { EffectGallery } from './components/effect-gallery.tsx';
import { EmailForm } from './components/email-form.tsx';
import { FreeDrag } from './components/free-drag.tsx';
import { HoverCard } from './components/hover-card.tsx';
import { IconRow } from './components/icon-row.tsx';
import { MorphDemo } from './components/morph-demo.tsx';
import { PopoverMenu } from './components/popover-menu.tsx';
import { PressButton } from './components/press-button.tsx';
import { PublishButton } from './components/publish-button.tsx';
import { PullPanel } from './components/pull-panel.tsx';
import { RouteSwitch } from './components/route-switch.tsx';
import { SegmentedControl } from './components/segmented-control.tsx';
import { Sheet } from './components/sheet.tsx';
import { SnapSlider } from './components/snap-slider.tsx';
import { StarRating } from './components/star-rating.tsx';
import { SwipeDeleteRow } from './components/swipe-delete-row.tsx';
import { SwipeList } from './components/swipe-list.tsx';
import { TaskList } from './components/task-list.tsx';
import { Toast } from './components/toast.tsx';
import { ToggleSwitch } from './components/toggle-switch.tsx';
import { TooltipButton } from './components/tooltip-button.tsx';
import { usePlayground } from './config/config-context.tsx';
import { ConfigPanel } from './config/config-panel.tsx';
import { CueBoard } from './config/cue-board.tsx';
import { useActiveVoices } from './use-active-voices.ts';

const faq = [
  { question: 'Does it ship audio files?', answer: 'No. Every cue is synthesised in code.' },
  { question: 'Can I use it with framer-motion?', answer: 'Yes. Pass motion: false.' },
  { question: 'Does it respect reduced motion?', answer: 'Movement fades; sounds stay.' },
];

function Demo({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Demos() {
  const { config } = usePlayground();
  const easeKey = config.motion.mode === 'tween' ? config.motion.ease : 'none';
  return (
    <div className="demos" key={easeKey}>
      <Demo title="Press">
        <PressButton>Save changes</PressButton>
      </Demo>
      <Demo title="Hover">
        <div className="hover-grid">
          <HoverCard title="Design" detail="12 files" />
          <HoverCard title="Research" detail="4 files" />
          <HoverCard title="Archive" detail="98 files" />
        </div>
      </Demo>
      <Demo title="Icons">
        <IconRow />
      </Demo>
      <Demo title="Toggle">
        <ToggleSwitch label="Notifications" />
      </Demo>
      <Demo title="Segmented">
        <SegmentedControl options={['Day', 'Week', 'Month']} />
      </Demo>
      <Demo title="Rating">
        <StarRating />
      </Demo>
      <Demo title="Tooltip">
        <div className="row">
          <TooltipButton label="Share" tip="Copy a link" />
          <TooltipButton label="Pin" tip="Keep at the top" />
        </div>
      </Demo>
      <Demo title="Menu">
        <PopoverMenu />
      </Demo>
      <Demo title="Accordion">
        <Accordion entries={faq} />
      </Demo>
      <Demo title="Async button">
        <PublishButton />
      </Demo>
      <Demo title="Drag">
        <SnapSlider />
      </Demo>
      <Demo title="Free drag">
        <FreeDrag />
      </Demo>
      <Demo title="Swipe">
        <SwipeList />
      </Demo>
      <Demo title="Swipe to delete">
        <SwipeDeleteRow />
      </Demo>
      <Demo title="Card stack">
        <CardStack />
      </Demo>
      <Demo title="Morph">
        <MorphDemo />
      </Demo>
      <Demo title="Pull to refresh">
        <PullPanel />
      </Demo>
      <Demo title="Sheet">
        <Sheet />
      </Demo>
      <Demo title="List">
        <CardList items={['Inbox', 'Drafts', 'Sent', 'Archive', 'Trash']} />
      </Demo>
      <Demo title="Tasks">
        <TaskList />
      </Demo>
      <Demo title="Pages">
        <RouteSwitch />
      </Demo>
      <Demo title="Form">
        <EmailForm />
      </Demo>
      <Demo title="Toast">
        <Toast message="Saved" />
      </Demo>
      <Demo title="Effects">
        <EffectGallery />
      </Demo>
      <Demo title="Cue board">
        <CueBoard />
      </Demo>
    </div>
  );
}

export function App() {
  const voices = useActiveVoices();
  return (
    <main ref={voices} className="gallery" data-testid="gallery" data-active-voices="0">
      <h1>Sonimate playground</h1>
      <div className="layout">
        <Demos />
        <ConfigPanel />
      </div>
    </main>
  );
}
