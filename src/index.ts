import type { Options } from './types'
import { createUnplugin } from 'unplugin'
import { generateComponentFromPath, iconPathRE, isIconPath, normalizeIconPath, resolveIconsPath } from './core/loader'
import { resolveOptions } from './core/options'

const RE_EXTENSION = /\.\w+$/
const RE_LEADING_SLASH = /^\//

const unplugin = createUnplugin<Options | undefined>((options = {}) => {
  const resolved = resolveOptions(options)

  return {
    name: 'unplugin-icons',
    enforce: 'pre',
    resolveId: {
      filter: { id: iconPathRE },
      handler(id) {
        if (!isIconPath(id)) {
          return null
        }
        const normalizedId = normalizeIconPath(id)
        // fix issue 322
        const queryIndex = normalizedId.indexOf('?')
        const base = (queryIndex > -1 ? normalizedId.slice(0, queryIndex) : normalizedId)
          .replace(RE_EXTENSION, '')
          .replace(RE_LEADING_SLASH, '')
        const query = queryIndex > -1 ? `?${normalizedId.slice(queryIndex + 1)}` : ''
        const res = `${base}${query}`
        const resolved = resolveIconsPath(res)
        // accept raw compiler from query params
        const compiler = resolved?.query?.raw === 'true' ? 'raw' : options.compiler
        if (compiler && typeof compiler !== 'string') {
          const ext = compiler.extension
          if (ext)
            return `${base}.${ext.startsWith('.') ? ext.slice(1) : ext}${query}`
        }
        else {
          switch (compiler) {
            case 'astro':
              return `${base}.astro${query}`
            case 'ember':
              return `${base}.js${query}`
            case 'jsx':
              return `${base}.jsx${query}`
            case 'qwik':
              return `${base}.jsx${query}`
            case 'marko':
              return `${base}.marko${query}`
            case 'svelte':
              return `${base}.svelte${query}`
            case 'solid':
              return `${base}.tsx${query}`
          }
        }
        return res
      },
    },
    load: {
      filter: { id: iconPathRE },
      async handler(id) {
        if (!isIconPath(id)) {
          return null
        }
        const {
          config,
          resolveVirtualIconPath,
        } = await resolved.then(({
          config,
          resolveVirtualIconPath,
        }) => ({
          config,
          resolveVirtualIconPath,
        }))
        const result = await generateComponentFromPath(id, config)
        if (result) {
          const path = resolveVirtualIconPath(
            result.resolved.collection,
            result.resolved.icon,
          )
          if (path) {
            this.addWatchFile(path)
          }
          return {
            code: result.code,
            map: { version: 3, mappings: '', sources: [] } as any,
          }
        }
      },
    },
    rollup: {
      api: {
        config: options,
      },
    },
    vite: {
      async handleHotUpdate(ctx) {
        const mGraph = ctx.server.moduleGraph
        const modules = await resolved.then(({
          invalidateHMR,
        }) => invalidateHMR(
          ctx.file,
          id => mGraph.getModuleById(id),
        ))
        return modules?.length ? modules : undefined
      },
    },
  }
})

export * from './types'

export default unplugin
