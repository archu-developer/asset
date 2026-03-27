import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['bajaj_logo.png'],
      manifest: {
        name: 'RK GROUPS - Asset Management',
        short_name: 'RK Assets',
        description: 'Enterprise Asset Management System for RK BAJAJ',
        theme_color: '#1e293b',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/bajaj_logo.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/bajaj_logo.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/bajaj_logo.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 7777,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Core React runtime
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          // Redux / RTK Query
          'vendor-redux': ['@reduxjs/toolkit', 'react-redux'],
          // UI libraries
          'vendor-ui': ['lucide-react'],
        },
      },
    },
  },
})
