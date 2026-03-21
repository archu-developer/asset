import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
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
