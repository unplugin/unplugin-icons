import { expect, it } from 'vitest'
import { EmberCompiler } from '../src/core/compilers/ember'
import Icons from '../src/vite'

function resolve(id: string) {
  const plugin = Icons({ compiler: 'ember' }) as any
  return (plugin.resolveId.handler ?? plugin.resolveId)(id)
}

it('resolves ember icons to .js modules, so babel precompiles their templates', () => {
  expect(resolve('~icons/logos/ember-tomster')).toBe('~icons/logos/ember-tomster.js')
  expect(resolve('virtual:icons/logos/ember-tomster')).toBe('~icons/logos/ember-tomster.js')
})

it('emits a template that babel-plugin-ember-template-compilation can precompile', async () => {
  const code = await EmberCompiler('<svg width="1.2em" height="1.2em"></svg>', 'test', 'icon', {} as any)

  expect(code).toMatchInlineSnapshot(`
    "import { template } from "@ember/template-compiler";

    const Icon = template("<svg ...attributes width=\\"1.2em\\" height=\\"1.2em\\"></svg>")
    export default Icon;"
  `)
})
