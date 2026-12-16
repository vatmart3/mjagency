import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Built into ../aurai so the static site serves it at /aurai.
export default defineConfig({
  plugins: [react()],
  base: '/aurai/',
  build: {
    outDir: '../aurai',
    emptyOutDir: true,
  },
})
