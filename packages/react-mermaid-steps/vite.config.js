import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', /^mermaid(\/|$)/],
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.jsx'],
    clearMocks: true,
  },
})
