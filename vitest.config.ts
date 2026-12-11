import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const root = fileURLToPath(new URL('.', import.meta.url))

/** Unit tests run against source on the root Vue 3. Dist gates live in tests-vue2 / tests-vue3. */
export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^vue-demi$/,
        replacement: path.resolve(root, 'node_modules/vue-demi/lib/v3/index.mjs'),
      },
    ],
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['src/**/__test__/**/*.test.ts'],
    reporters: ['default', 'junit'],
    outputFile: {
      junit: './reports/unit.junit.xml',
    },
  },
})
