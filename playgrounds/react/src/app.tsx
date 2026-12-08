import { CardList } from './components/card-list.tsx';
import { EmailForm } from './components/email-form.tsx';
import { IconRow } from './components/icon-row.tsx';
import { PressButton } from './components/press-button.tsx';
import { RouteSwitch } from './components/route-switch.tsx';
import { Sheet } from './components/sheet.tsx';
import { SnapSlider } from './components/snap-slider.tsx';
import { TaskList } from './components/task-list.tsx';
import { Toast } from './components/toast.tsx';
import { ToggleSwitch } from './components/toggle-switch.tsx';
import { SoundControls } from './sound-controls.tsx';
import { useActiveVoices } from './use-active-voices.ts';

export function App() {
  const voices = useActiveVoices();
  return (
    <main ref={voices} className="gallery" data-testid="gallery" data-active-voices="0">
      <h1>Sonimate playground</h1>
      <SoundControls />
      <section>
        <h2>Press</h2>
        <PressButton>Save changes</PressButton>
      </section>
      <section>
        <h2>Icons</h2>
        <IconRow />
      </section>
      <section>
        <h2>Toggle</h2>
        <ToggleSwitch label="Notifications" />
      </section>
      <section>
        <h2>Drag</h2>
        <SnapSlider />
      </section>
      <section>
        <h2>Sheet</h2>
        <Sheet />
      </section>
      <section>
        <h2>List</h2>
        <CardList items={['Inbox', 'Drafts', 'Sent', 'Archive', 'Trash']} />
      </section>
      <section>
        <h2>Tasks</h2>
        <TaskList />
      </section>
      <section>
        <h2>Pages</h2>
        <RouteSwitch />
      </section>
      <section>
        <h2>Form</h2>
        <EmailForm />
      </section>
      <section>
        <h2>Toast</h2>
        <Toast message="Saved" />
      </section>
    </main>
  );
}
