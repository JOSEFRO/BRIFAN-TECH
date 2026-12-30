import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const previewHost = loadEnv('preview', '.', 'CODEX_PREVIEW_').CODEX_PREVIEW_HOST

export default defineConfig({
  preview: { allowedHosts: previewHost ? [previewHost] : [] },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/@supabase/')) return 'supabase'
        },
      },
    },
  },
  base: '/BRIFAN-TECH/',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': '/src' } },
})
