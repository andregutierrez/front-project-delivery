import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
    ],
  },
  // O core é consumido como source (workspace), não como lib pré-buildada.
  // Excluir do optimizeDeps garante que o Vite processe os .vue do core
  // direto da fonte (HMR ao vivo) e nunca sirva uma versão antiga em cache.
  optimizeDeps: {
    exclude: ['@andregutierrez/core-ui', '@andregutierrez/core-tokens', '@andregutierrez/core-api-client'],
  },
  server: {
    port: 5200,
    open: false,
    proxy: {
      '/v1/delivery': {
        target: 'http://localhost:5021',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/v1\/delivery/, '/api/v1/delivery'),
      },
      '/hubs': {
        target: 'http://localhost:5090',
        changeOrigin: true,
        ws: true,
      },
    },
  },
})
