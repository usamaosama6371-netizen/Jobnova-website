import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import viteCompression from 'vite-plugin-compression'
import { VitePWA } from 'vite-plugin-pwa'

// base './' so the built site works on GitHub Pages project sites,
// Cloudflare Pages, and any static host without config changes.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    viteCompression({ algorithm: 'brotliCompress' }),
    viteCompression({ algorithm: 'gzip' }),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Jobnova — Jobs Worldwide',
        short_name: 'Jobnova',
        description: 'Verified jobs worldwide with salary, work permit & official apply links. No fake jobs. No agent fees.',
        theme_color: '#0A1F44',
        background_color: '#0A1F44',
        display: 'standalone',
        start_url: '.',
        icons: [
          { src: 'logo.svg', sizes: 'any', type: 'image/svg+xml' },
          { src: 'logo.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'logo.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
        runtimeCaching: [
          { urlPattern: /\.(?:png|jpg|jpeg|webp|svg)$/, handler: 'CacheFirst', options: { cacheName: 'images', expiration: { maxEntries: 100, maxAgeSeconds: 2592000 } } }
        ]
      }
    })
  ],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) return 'react'
          if (id.includes('node_modules/framer-motion') || id.includes('node_modules/motion')) return 'motion'
        }
      }
    }
  }
})
