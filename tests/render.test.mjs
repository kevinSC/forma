import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

test('displays Spanish control names and retains the JSX identifiers', async t => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { App } = await vite.ssrLoadModule('/src/main.tsx')
  const html = renderToStaticMarkup(createElement(App))
  assert.ok(html.includes('Elige un componente y modifica sus propiedades'), 'Expected neutral Spanish instructions')
  for (const label of ['Botón', 'Interruptor', 'Casilla', 'Desplegable']) {
    assert.ok(html.includes(label), label)
  }
  assert.match(html, /&lt;Button/)
})
