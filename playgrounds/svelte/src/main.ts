import { configureAudio } from 'sonimate';
import { mount } from 'svelte';
import App from './app.svelte';
import './styles.css';

configureAudio();
const target = document.getElementById('app');
if (target) mount(App, { target });
