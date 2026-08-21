import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    coverage: {
      provider: 'v8',
      include: ['src/lib/**', 'src/components/**', 'src/modes/**'],
      exclude: ['src/test/**'],
      thresholds: {
        'src/lib/match.js': { lines: 100 },
        'src/lib/missStore.js': { lines: 100 },
        'src/components/EmptyResult.jsx': { lines: 80 },
        'src/components/ConditionForm.jsx': { lines: 70 },
      },
    },
  },
})
