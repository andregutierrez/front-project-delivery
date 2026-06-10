# @andregutierrez/core-tokens

Design tokens do sistema **CORE**: paleta, tipografia, spacing scale, motion,
elevation.

Distribuído como:
- **CSS vars** em `tokens.css` (consumir via `import '@andregutierrez/core-tokens/css'`)
- **Tailwind preset** em `tailwind.preset.cjs` (estender via `presets:`)
- **Constantes TS** no entrypoint padrão (para uso programático em gráficos, etc.)

## Instalação

```sh
pnpm add @andregutierrez/core-tokens
```

## Uso

```ts
import { brandColor, aiColor, FONT_SANS } from '@andregutierrez/core-tokens'
import '@andregutierrez/core-tokens/css'

// tailwind.config.js
module.exports = {
  presets: [require('@andregutierrez/core-tokens/preset')],
}
```
