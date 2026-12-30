import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { useGameStore } from './stores/game';
import './style.css';
import { setupPwa } from './lib/pwa';

setupPwa(import.meta.env.PROD);
const app = createApp(App).use(createPinia());
useGameStore().connect();
app.mount('#app');
