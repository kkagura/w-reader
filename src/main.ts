import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './app/App.vue'
import './styles/base.css'
import './styles/themes.css'
import './styles/terminal.css'

createApp(App).use(createPinia()).mount('#app')
