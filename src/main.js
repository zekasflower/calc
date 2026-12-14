import { createApp } from 'vue'
import { inject } from '@vercel/analytics'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-700.css'
import '@fontsource/chokokutai/latin-400.css'
import './index.css'
import App from './App.vue'

createApp(App).mount('#app')

inject()
