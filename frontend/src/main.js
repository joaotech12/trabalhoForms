import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import './style.css';
import './comum/estilos/variaveis.css';

createApp(App).use(router).mount('#app');
