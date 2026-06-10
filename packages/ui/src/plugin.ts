import type { App } from 'vue'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'

export interface CoreUIOptions {
  theme?: 'light' | 'dark'
  density?: 'compact' | 'regular' | 'comfortable'
}

export function CoreUIPlugin(options: CoreUIOptions = {}) {
  return {
    install(app: App) {
      app.use(PrimeVue, { unstyled: true })
      app.use(ToastService)
      app.use(ConfirmationService)

      const theme = options.theme ?? 'light'
      const density = options.density ?? 'regular'
      const root = document.documentElement
      root.dataset.theme = theme
      root.dataset.density = density
    },
  }
}
