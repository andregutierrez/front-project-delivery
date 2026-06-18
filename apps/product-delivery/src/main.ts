import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'

import App from './App.vue'
import { router } from './router'

import '@andregutierrez/core-tokens/css'
import '@andregutierrez/core-ui/styles'
import './styles.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(PrimeVue, { unstyled: true })
app.use(ToastService)
app.mount('#app')
