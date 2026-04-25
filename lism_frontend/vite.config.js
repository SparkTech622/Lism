import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      // Every /api/* request from the browser goes to the Rust backend
      '/api': {
        target: 'http://0.0.0.0:8080',
        changeOrigin: true,
      },
    },
  },
})