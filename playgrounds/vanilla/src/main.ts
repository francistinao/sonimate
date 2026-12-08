import { configureAudio } from 'sonimate';
import { init } from 'sonimate/auto';
import './styles.css';

init();

const gallery = document.querySelector<HTMLElement>('[data-testid="gallery"]');
const engine = configureAudio();
const showVoices = () => {
  gallery?.setAttribute('data-active-voices', String(engine.activeVoices));
  requestAnimationFrame(showVoices);
};
showVoices();

const toggle = document.querySelector('[data-testid="toggle-switch"]');
toggle?.addEventListener('click', () => {
  toggle.setAttribute('aria-checked', String(toggle.getAttribute('aria-checked') !== 'true'));
});

const sheet = document.querySelector<HTMLDialogElement>('[data-testid="sheet"]');
document
  .querySelector('[data-testid="sheet-trigger"]')
  ?.addEventListener('click', () => sheet?.showModal());

document.querySelector('[data-testid="add-button"]')?.addEventListener('click', () => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button';
  button.textContent = 'Pressable';
  button.dataset.sonimate = 'press';
  button.dataset.testid = 'added-press';
  document.querySelector('[data-testid="added"]')?.append(button);
});
