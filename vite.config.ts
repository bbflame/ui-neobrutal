import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { defineConfig } from 'vitest/config'

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url))

export default defineConfig({
  plugins: [
    vue(),
    dts({
      tsconfigPath: './tsconfig.build.json',
      entryRoot: 'src',
    }),
  ],
  build: {
    lib: {
      entry: {
        'index': src('index.ts'),
        'vee-validate': src('vee-validate.ts'),
        'nuxt': src('nuxt.ts'),
      },
      formats: ['es'],
      cssFileName: 'styles',
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: ['vue', 'vee-validate', '@nuxt/kit', /^#/],
    },
  },
  test: {
    environment: 'happy-dom',
    include: ['test/**/*.spec.ts'],
    restoreMocks: true,
  },
})
