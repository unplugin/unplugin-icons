import * as fsPromises from 'node:fs/promises'
import { defineConfig } from 'tsdown/config'

const RE_DTS_EXTENSION = /\.d\.ts$/

export default defineConfig({
  entry: ['src/*.ts'],
  dts: true,
  deps: {
    neverBundle: ['vue', 'vite', 'rollup', '@iconify/json/package.json'],
    onlyBundle: ['@antfu/utils'],
  },
  publint: true,
  attw: {
    profile: 'esm-only',
    level: 'error',
  },
  exports: {
    async customExports(exp) {
      // replace this for await with `import { glob } from 'node:fs/promises'
      // requires node v22.14.0+ => https://nodejs.org/api/fs.html
      for await (const [key, types] of getDtsTypesFiles()) {
        if (!exp[key]) {
          exp[key] = { types }
        }
      }
      return exp
    },
  },
})

async function* getDtsTypesFiles(): AsyncGenerator<[
  key: string,
  types: string,
], undefined, void> {
  const files = await fsPromises.readdir('./types/')
  for (const file of files) {
    if (file.endsWith('.d.ts') && file !== 'index.d.ts') {
      yield [`./types/${file.replace(RE_DTS_EXTENSION, '')}`, `./types/${file}`] as const
    }
  }
}
