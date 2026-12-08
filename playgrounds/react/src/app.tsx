import { CardList } from './components/card-list.tsx';
import { PressButton } from './components/press-button.tsx';
import { Sheet } from './components/sheet.tsx';
import { Toast } from './components/toast.tsx';
import { ToggleSwitch } from './components/toggle-switch.tsx';

export function App() {
  return (
    <main className="gallery">
      <h1>Sonimate playground</h1>
      <section>
        <h2>Press</h2>
        <PressButton>Save changes</PressButton>
      </section>
      <section>
        <h2>Toggle</h2>
        <ToggleSwitch label="Notifications" />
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
        <h2>Toast</h2>
        <Toast message="Saved" />
      </section>
    </main>
  );
}
