import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const playground = fileURLToPath(new URL('.', import.meta.url))
const repo = fileURLToPath(new URL('..', import.meta.url))

export default defineConfig({
  root: playground,
  plugins: [vue()],
  resolve: {
    alias: [
      {
        find: /^vue-demi$/,
        replacement: fileURLToPath(new URL('../node_modules/vue-demi/lib/v3/index.mjs', import.meta.url)),
      },
    ],
  },
  server: {
    port: 5173,
    fs: {
      allow: [repo],
    },
  },
})
