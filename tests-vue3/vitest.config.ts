import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const pkgRoot = fileURLToPath(new URL('.', import.meta.url))

/** Dist gate: resolve vue-flank-layout via package exports against this package's Vue 3. */
export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^vue-demi$/,
        replacement: path.resolve(pkgRoot, '../node_modules/vue-demi/lib/v3/index.mjs'),
      },
      { find: 'vue', replacement: path.resolve(pkgRoot, 'node_modules/vue') },
    ],
    dedupe: ['vue'],
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./setup.ts'],
    include: ['./integration/**/*.test.ts'],
    server: {
      deps: {
        inline: ['vue-flank-layout', 'vue-demi'],
      },
    },
    reporters: ['default', 'junit'],
    outputFile: {
      junit: '../reports/vue3.junit.xml',
    },
    typecheck: {
      enabled: true,
      include: ['./typecheck/**/*.test-d.ts'],
      tsconfig: './tsconfig.json',
    },
  },
})
