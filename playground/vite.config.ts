import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// Dev playground: `pnpm dev`. Imports the kit from source, so edits in src/ hot-reload here.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [vue()],
  resolve: {
    alias: [
      { find: /^ui-neobrutal\/vee-validate$/, replacement: fileURLToPath(new URL('../src/vee-validate.ts', import.meta.url)) },
      { find: /^ui-neobrutal$/, replacement: fileURLToPath(new URL('../src/index.ts', import.meta.url)) },
    ],
  },
  build: {
    outDir: fileURLToPath(new URL('../dist-playground', import.meta.url)),
    emptyOutDir: true,
  },
})
