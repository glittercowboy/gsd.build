import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import { resolve } from 'path'

// Native modules that must be loaded from node_modules at runtime
// Cannot be bundled because they contain platform-specific .node binaries
const nativeModules = [
  'better-sqlite3',
  '@lancedb/lancedb',
  'kuzu'
]

export default defineConfig({
  main: {
    plugins: [
      externalizeDepsPlugin({
        // Explicitly include native modules to ensure they're externalized
        include: nativeModules
      })
    ],
    build: {
      // Ensure native modules are never bundled
      commonjsOptions: {
        ignoreDynamicRequires: true
      },
      rollupOptions: {
        external: [
          'electron',
          // Externalize native modules and all their subpaths
          'better-sqlite3',
          '@lancedb/lancedb',
          'kuzu',
          /^better-sqlite3\/.*/,
          /^@lancedb\/.*/,
          /^kuzu\/.*/
        ]
      }
    },
    resolve: {
      alias: {
        '@shared': resolve(__dirname, 'src/shared')
      }
    }
  },
  preload: {
    plugins: [
      externalizeDepsPlugin({
        include: nativeModules
      })
    ],
    build: {
      rollupOptions: {
        external: ['electron', ...nativeModules]
      }
    },
    resolve: {
      alias: {
        '@shared': resolve(__dirname, 'src/shared')
      }
    }
  },
  renderer: {
    resolve: {
      alias: {
        '@shared': resolve(__dirname, 'src/shared')
      }
    }
  }
})
