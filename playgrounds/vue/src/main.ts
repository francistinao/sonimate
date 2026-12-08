import { configureAudio } from 'sonimate';
import { createApp } from 'vue';
import App from './app.vue';
import './styles.css';

configureAudio();
createApp(App).mount('#app');
