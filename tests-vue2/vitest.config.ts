import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const pkgRoot = fileURLToPath(new URL('.', import.meta.url))
const vue2 = path.resolve(pkgRoot, 'node_modules/vue/dist/vue.runtime.esm.js')

/** Dist gate: published entry, pinned to Vue 2.7. */
export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^vue-demi$/,
        replacement: path.resolve(pkgRoot, '../node_modules/vue-demi/lib/v2.7/index.mjs'),
      },
      // Exact: a prefix match on "vue" would also rewrite "vue-demi".
      { find: /^vue$/, replacement: vue2 },
    ],
    dedupe: ['vue'],
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./setup.ts'],
    include: ['./integration/**/*.test.ts'],
    server: {
      deps: {
        // Bundle vue-demi so its `import from 'vue'` hits the Vue 2.7 alias.
        inline: ['vue-flank-layout', 'vue-demi'],
      },
    },
    reporters: ['default', 'junit'],
    outputFile: {
      junit: '../reports/vue2.junit.xml',
    },
    typecheck: {
      enabled: true,
      include: ['./typecheck/**/*.test-d.ts'],
      tsconfig: './tsconfig.json',
    },
  },
})
