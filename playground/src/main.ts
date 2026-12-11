import { createApp } from 'vue'
import App from './App.vue'
import { transitionCss } from './transition-css'
import './style.css'

const style = document.createElement('style')
style.id = 'flank-playground-transition'
style.textContent = transitionCss
document.head.appendChild(style)

createApp(App).mount('#app')
