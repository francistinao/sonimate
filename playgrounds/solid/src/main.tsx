import { render } from '@solidjs/web';
import { configureAudio } from 'sonimate';
import { App } from './app.tsx';
import './styles.css';

configureAudio();
const target = document.getElementById('app');
if (target) render(() => <App />, target);
