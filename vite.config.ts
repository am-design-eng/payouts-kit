import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// base: './' makes the built files work from any folder or host.
export default defineConfig({
  base: './',
  plugins: [react()],
  // Tests run in jsdom, a pretend browser
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
