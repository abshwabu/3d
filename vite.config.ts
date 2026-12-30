import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { templateCompilerOptions } from '@tresjs/core'

const VIRTUAL_MODEL_ID = 'virtual:product-model'
const RESOLVED_VIRTUAL_MODEL_ID = `\0${VIRTUAL_MODEL_ID}`

function productModelPlugin(): Plugin {
  const modelDiskPath = resolve(process.cwd(), 'public/models/product.glb')

  return {
    name: 'product-model-detector',
    resolveId(id) {
      if (id === VIRTUAL_MODEL_ID) {
        return RESOLVED_VIRTUAL_MODEL_ID
      }
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_MODEL_ID) {
        const hasModel = existsSync(modelDiskPath)
        return [
          `export const HAS_PRODUCT_MODEL = ${JSON.stringify(hasModel)};`,
          `export const PRODUCT_MODEL_URL = '/models/product.glb';`,
        ].join('\n')
      }
    },
    configureServer(server) {
      const modelsDir = resolve(process.cwd(), 'public/models')
      server.watcher.add(modelsDir)

      const invalidate = (changedPath: string) => {
        if (resolve(changedPath) !== modelDiskPath) return
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MODEL_ID)
        if (mod) {
          server.moduleGraph.invalidateModule(mod)
        }
        server.ws.send({ type: 'full-reload' })
      }

      server.watcher.on('add', invalidate)
      server.watcher.on('unlink', invalidate)
    },
  }
}

export default defineConfig({
  plugins: [
    vue({
      ...templateCompilerOptions,
    }),
    productModelPlugin(),
  ],
})
