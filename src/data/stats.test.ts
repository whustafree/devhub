import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deriveStats } from './stats.ts'

const base = { id: 0, name: 'r', description: '', html_url: 'u', homepage: null, language: null, stargazers_count: 0, forks_count: 0, updated_at: '2026-12-16T00:00:00Z', topics: [], fork: false, archived: false }
const dl = (n: number) => Array.from({ length: n }, (_, i) => ({ name: `a${i}.apk`, size: 1, browser_download_url: 'u', kind: 'apk' as const }))

test('deriveStats con lista vacía', () => {
  assert.deepEqual(deriveStats([]), { repoCount: 0, downloadCount: 0, reposWithDownloads: 0 })
})

test('deriveStats suma descargas y cuenta repos con descargas', () => {
  const repos = [
    { ...base, id: 1, name: 'a', downloads: dl(2) },
    { ...base, id: 2, name: 'b', downloads: [] },
    { ...base, id: 3, name: 'c', downloads: dl(1) },
  ]
  assert.deepEqual(deriveStats(repos), { repoCount: 3, downloadCount: 3, reposWithDownloads: 2 })
})
