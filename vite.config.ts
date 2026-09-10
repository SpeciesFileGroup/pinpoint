/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig(async ({ mode }) => {
  const base = process.env.VITE_BASE_URL || '/'
  const config = {
    base,
    // The demo and the library must not share an output directory: `dist` is
    // what gets published to npm.
    build: {
      outDir: 'dist-demo'
    },
    plugins: [vue()],
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: 'src/setupTests.ts'
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src')
      }
    }
  }

  if (mode === 'lib') {
    // Imported lazily so the declaration plugin is only loaded by the library
    // build. Tests and the demo build do not need it and must not break when
    // it cannot load.
    const { default: dts } = await import('vite-plugin-dts')

    config.plugins.push(
      dts({
        tsconfigPath: './tsconfig.app.json',
        rollupTypes: true,
        insertTypesEntry: true,
        include: ['src/**/*.ts', 'src/**/*.vue'],
        exclude: [
          'src/**/*.spec.ts',
          'src/mock/**',
          'src/setupTests.ts',
          'src/App.vue',
          'src/main.ts',
          'src/components/Demo/**'
        ]
      })
    )

    Object.assign(config, {
      build: {
        lib: {
          entry: path.resolve(__dirname, 'src/lib/main.ts'),
          name: 'pinpoint',
          fileName: 'pinpoint'
        },
        rollupOptions: {
          external: ['vue'],
          output: {
            globals: {
              vue: 'Vue'
            }
          }
        }
      }
    })
  }

  return config
})
