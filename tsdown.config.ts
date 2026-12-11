import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: false,
  // Keep .js (ESM) + .cjs so package.json exports stay valid.
  fixedExtension: false,
  deps: {
    // Leave both external. vue-demi switches to Vue 2.7 or Vue 3 when the consumer installs.
    neverBundle: ['vue', 'vue-demi'],
  },
})
