import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { configureAudio, unlockOnFirstGesture } from 'sonimate';
import { App } from './app.tsx';
import './styles.css';

configureAudio();
unlockOnFirstGesture();

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
