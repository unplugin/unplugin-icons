import { expect, it } from 'vitest'
import Icons from '../src/vite'

function resolve(compiler: string, id: string) {
  const plugin = Icons({ compiler: compiler as any }) as any
  return (plugin.resolveId.handler ?? plugin.resolveId)(id)
}

it('keeps query params when appending svelte extension (#408)', async () => {
  expect(await resolve('svelte', 'virtual:icons/material-symbols/files?width=24px&height=24px'))
    .toBe('~icons/material-symbols/files.svelte?width=24px&height=24px')
})

it('keeps query params when appending extension for other compilers (#408)', async () => {
  expect(await resolve('jsx', 'virtual:icons/mdi/home?width=1em&height=1em'))
    .toBe('~icons/mdi/home.jsx?width=1em&height=1em')
  expect(await resolve('solid', 'virtual:icons/mdi/home?width=1em&height=1em'))
    .toBe('~icons/mdi/home.tsx?width=1em&height=1em')
})

it('keeps raw query param when resolving (#408)', async () => {
  expect(await resolve('svelte', 'virtual:icons/mdi/home?raw=true&width=24px&height=24px'))
    .toBe('~icons/mdi/home?raw=true&width=24px&height=24px')
})
