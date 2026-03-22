import { createApp } from 'vue'
import './css/style.css'
import App from './app.vue'
import router from './router/router'

createApp(App).use(router).mount('#app')
