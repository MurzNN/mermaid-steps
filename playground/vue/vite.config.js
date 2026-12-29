import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  plugins: [vue()],
  resolve: {
    dedupe: ['vue'],
  },
  build: {
    outDir: fileURLToPath(new URL('../../playground-dist/vue', import.meta.url)),
    emptyOutDir: true,
  },
  test: {
    environment: 'jsdom',
    include: ['playground.test.js'],
    clearMocks: true,
  },
})
