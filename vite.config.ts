import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Usar esbuild como minifier (mais rápido)
    minify: 'esbuild',
    rollupOptions: {
      output: {
        // Code splitting para melhor cache
        manualChunks: {
          // Separar bibliotecas pesadas
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'query-vendor': ['@tanstack/react-query'],
          'utils': ['sonner', 'lucide-react'],
        },
      },
    },
    // Aumentar limit do chunk warning
    chunkSizeWarningLimit: 1000,
    // Otimizações de assets
    assetsInlineLimit: 4096,
    reportCompressedSize: false,
  },
})
