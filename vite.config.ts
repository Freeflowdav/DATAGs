import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
    dedupe: ['react', 'react-dom'],
  },
  // Pre-bundle deps that are only reached through lazily-seen imports, so Vite doesn't
  // re-optimise mid-session and load a second copy of React (invalid hook call).
  optimizeDeps: {
    include: ['@base-ui/react/button', '@base-ui/react/menu', '@base-ui/react/progress', 'motion/react'],
  },
})
