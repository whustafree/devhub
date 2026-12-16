import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createCache, createLoader, CACHE_TTL_MS } from './github-loader.ts'

function mem(): { getItem(k: string): string | null; setItem(k: string, v: string): void; map: Map<string, string> } {
  const map = new Map<string, string>()
  return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => { map.set(k, v) } }
}
const repo = (id: number) => ({ id, name: 'r' + id, description: 'd', html_url: 'u', homepage: null, language: null, stargazers_count: 0, forks_count: 0, updated_at: '2026-12-16T00:00:00Z', topics: [], fork: false, archived: false, downloads: [] })
const profile = { login: 'whustafree', name: 'Gustavo', bio: 'dev', avatar_url: 'a', html_url: 'h', public_repos: 20 }

test('cache: vacío, escrito, expirado y corrupto', () => {
  let t = 1000
  const s = mem(); const c = createCache(s, () => t)
  assert.equal(c.read(), null)
  c.write({ savedAt: t, data: [repo(1)], profile })
  assert.equal(c.read()?.data.length, 1)
  t += CACHE_TTL_MS + 1
  assert.equal(c.read(), null)
  s.setItem('devhub:repos:v1', '{roto')
  assert.equal(createCache(s, () => 1000).read(), null)
})

test('loader: primera carga llama fetch y escribe cache', async () => {
  let n = 0
  const s = mem()
  const l = createLoader({ storage: s, fetchAll: async () => { n++; return { repos: [repo(1), repo(2)], profile } } })
  const r = await l.load()
  assert.equal(n, 1); assert.equal(r.data.length, 2); assert.equal(r.fromCache, false); assert.equal(r.error, null)
  assert.equal(createCache(s, () => 1000).read()?.data.length, 2)
})

test('loader: cache hit responde al instante y revalida en segundo plano', async () => {
  let n = 0
  const updates: Array<{ data: Array<{ name: string }>; error: string | null }> = []
  const s = mem()
  const l = createLoader({
    storage: s,
    fetchAll: async () => { n++; return { repos: [repo(n)], profile } },
    onUpdate: r => updates.push(r),
  })
  const first = await l.load()
  assert.equal(n, 1); assert.equal(first.data.length, 1)
  const second = await l.load()
  assert.equal(second.fromCache, true)
  assert.deepEqual(second.data.map(r => r.name), ['r1'])
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(n, 2)
  assert.equal(updates.length, 1)
  assert.equal(updates[0].data[0].name, 'r2')
  assert.equal(updates[0].error, null)
})

test('loader: fallo en revalidación conserva cache y avisa', async () => {
  let fail = false
  const updates: Array<{ data: Array<{ name: string }>; error: string | null }> = []
  const s = mem()
  const l = createLoader({
    storage: s,
    fetchAll: async () => {
      if (fail) throw new Error('429')
      return { repos: [repo(1)], profile }
    },
    onUpdate: r => updates.push(r),
  })
  await l.load()
  fail = true
  const cached = await l.load()
  assert.equal(cached.fromCache, true)
  assert.equal(cached.error, null)
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(updates.length, 1)
  assert.deepEqual(updates[0].data.map(r => r.name), ['r1'])
  assert.match(updates[0].error ?? '', /429/)
})

test('loader: force y expiración llaman fetch', async () => {
  let n = 0; let t = 1000
  const s = mem()
  const l = createLoader({ storage: s, now: () => t, fetchAll: async () => { n++; return { repos: [repo(1)], profile } } })
  await l.load(); await l.load(true)
  t += CACHE_TTL_MS + 1
  await l.load()
  assert.equal(n, 3)
})

test('loader: datos frescos reemplazan cache (repo borrado desaparece)', async () => {
  const s = mem(); let repos = [repo(1), repo(2)]
  const l = createLoader({ storage: s, fetchAll: async () => ({ repos, profile }) })
  await l.load(); repos = [repo(1)]; const r = await l.load(true)
  assert.deepEqual(r.data.map(x => x.name), ['r1'])
})

test('loader: fallo con cache conserva datos y marca fromCache', async () => {
  const s = mem()
  const l = createLoader({ storage: s, fetchAll: async () => ({ repos: [repo(1)], profile }) })
  await l.load()
  const f = createLoader({ storage: s, fetchAll: async () => { throw new Error('rate limit') } })
  const r = await f.load(true)
  assert.equal(r.data.length, 1); assert.equal(r.fromCache, true); assert.match(r.error ?? '', /rate limit/)
})

test('loader: fallo sin cache rechaza', async () => {
  const l = createLoader({ storage: mem(), fetchAll: async () => { throw new Error('sin red') } })
  await assert.rejects(() => l.load(), /sin red/)
})

test('cache: rechaza entradas malformadas', () => {
  const s = mem()
  s.setItem('devhub:repos:v1', JSON.stringify({ savedAt: 1000, data: [{}], profile: null }))
  assert.equal(createCache(s, () => 1000).read(), null)
})

test('loader: propaga el warning de fetchAll', async () => {
  const l = createLoader({
    storage: mem(),
    fetchAll: async () => ({ repos: [repo(1)], profile, warning: 'algunas descargas fallaron' }),
  })
  const r = await l.load()
  assert.equal(r.warning, 'algunas descargas fallaron')
})
