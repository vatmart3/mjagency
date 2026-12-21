import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

/*
 * Deux sorties :
 * - `npm run build`      → dist/, servie à la racine d'un domaine (projet Vercel à part)
 * - `npm run build:site` → ../mes-semaines/, servie sur le site sous /mes-semaines
 */
export default defineConfig(({ mode }) => {
  const base = mode === 'site' ? '/mes-semaines/' : '/'
  // Sans barre finale : le site sert /mes-semaines (trailingSlash: false).
  const scope = mode === 'site' ? '/mes-semaines' : '/'
  return {
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      scope,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Mes semaines',
        short_name: 'Mes semaines',
        description: 'Carnet de musculation : séances, semaines et progrès.',
        lang: 'fr',
        start_url: scope,
        scope,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0b0b0c',
        theme_color: '#0b0b0c',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        navigateFallback: `${base}index.html`,
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
  },
  }
})
