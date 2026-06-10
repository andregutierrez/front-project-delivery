# @andregutierrez/core-ui

Biblioteca de componentes Vue 3 + PrimeVue 4 (unstyled) do design system **CORE**.

Inclui ~50 primitivas (botões, inputs, dialog, drawer, sidebar, command palette, chat,
data table, toast) + 14 layouts (`CoreAppShell`, `CorePageShell`, `CorePageHeader`,
`CorePageBody`, `CoreTopbar`, `CoreStack`, `CoreCluster`, `CoreGrid`, etc.) + composables
(`useToast`).

## Instalação

```sh
pnpm add @andregutierrez/core-ui @andregutierrez/core-tokens primevue vue
```

> `vue` e `primevue` são peer dependencies.

## Uso

```ts
// main.ts
import { createApp } from 'vue'
import { CoreUIPlugin } from '@andregutierrez/core-ui'
import '@andregutierrez/core-tokens/css'
import '@andregutierrez/core-ui/styles'
import App from './App.vue'

createApp(App)
  .use(CoreUIPlugin({ theme: 'light', density: 'regular' }))
  .mount('#app')
```

## Tailwind

Para reusar a paleta + spacing scale do design system, estenda o preset:

```js
// tailwind.config.js
module.exports = {
  presets: [require('@andregutierrez/core-tokens/preset')],
  content: ['./src/**/*.{vue,ts}'],
}
```
