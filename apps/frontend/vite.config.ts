import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), tailwindcss()],
  server: {
    // Même origine pour le frontend et l'API : le cookie de session fonctionne sans réglage.
    proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:5000' },
  },
})
