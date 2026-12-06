import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  base: '/', // <-- добавено: указва относителни пътища
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    proxy: {
      '/api': 'http://127.0.0.1:5000',
      '/socket.io': { target: 'http://127.0.0.1:5000', ws: true },
      '/images/blogs': 'http://127.0.0.1:5000',
      '/images/partners': 'http://127.0.0.1:5000',
      '/images/events': 'http://127.0.0.1:5000',
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
})
