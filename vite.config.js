import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The deploy workflow passes the address GitHub Pages serves the site from.
const base = process.env.BASE_PATH === undefined ? '/squiiids' : process.env.BASE_PATH

export default defineConfig({
  base: `${base.replace(/\/$/, '')}/`,
  plugins: [react()],
  build: {
    rollupOptions: { input: ['index.html', '404.html'] },
  },
})
