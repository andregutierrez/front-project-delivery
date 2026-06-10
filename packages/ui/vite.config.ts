import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

// Library build for @andregutierrez/core-ui.
// Generates ESM bundle + CSS. Type declarations are emitted by vue-tsc (see scripts).
export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: () => 'index.js',
    },
    sourcemap: true,
    emptyOutDir: true,
    rollupOptions: {
      // Não embute dependências que o consumer deve fornecer.
      external: [
        'vue',
        'vue-router',
        'primevue',
        /^primevue\//,
        'lucide-vue-next',
        '@andregutierrez/core-tokens',
        /^@vue-flow\//,
      ],
      output: {
        assetFileNames: (asset) => (asset.name === 'style.css' ? 'index.css' : asset.name ?? '[name][extname]'),
      },
    },
  },
})
