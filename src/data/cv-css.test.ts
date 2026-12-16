import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8')

test('index.css define impresión limpia del CV', () => {
  assert.match(css, /@media\s+print/)
  assert.match(css, /#cv-print/)
  assert.match(css, /\.no-print/)
  assert.match(css, /break-inside:\s*avoid/)
})

test('index.css oculta el resto al imprimir y respeta reduced motion', () => {
  assert.match(css, /#root\s*>\s*\*:not\(#cv-print\)/)
  assert.match(css, /prefers-reduced-motion/)
  assert.match(css, /animation:\s*none/)
})
