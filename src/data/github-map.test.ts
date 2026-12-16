import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getDownloadKind, mapDownloads, mapRepo, mergeReposWithDownloads, formatSize, relativeTime, languageColor, deriveCategories, resolveActiveCategory } from './github-map.ts'

test('getDownloadKind reconoce extensiones y descarta version files', () => {
  assert.equal(getDownloadKind('Glucora.apk'), 'apk')
  assert.equal(getDownloadKind('FotoCard.Studio.Setup.0.1.0.exe'), 'exe')
  assert.equal(getDownloadKind('GameRadar-v2.9.1-release.apk'), 'apk')
  assert.equal(getDownloadKind('GameRadar-v2.9.1.aab'), 'aab')
  assert.equal(getDownloadKind('imprimirfotos-0.1.0.flatpak'), 'flatpak')
  assert.equal(getDownloadKind('foo.AppImage'), 'appimage')
  assert.equal(getDownloadKind('version.txt'), null)
  assert.equal(getDownloadKind('version.json'), null)
})

test('mapDownloads filtra no instalables y conserva url y tamaño', () => {
  const assets = [
    { name: 'App.apk', size: 1048576, browser_download_url: 'https://x/App.apk', content_type: 'application/vnd.android.package-archive' },
    { name: 'version.json', size: 12, browser_download_url: 'https://x/version.json', content_type: 'application/json' },
  ]
  assert.deepEqual(mapDownloads(assets), [
    { name: 'App.apk', size: 1048576, browser_download_url: 'https://x/App.apk', kind: 'apk' },
  ])
})

test('mapRepo rellena descripción vacía', () => {
  const api = { id: 1, name: 'r', description: null, html_url: 'https://github.com/whustafree/r', homepage: null, language: null, stargazers_count: 0, forks_count: 0, updated_at: '2026-12-16T00:00:00Z', topics: [], fork: false, archived: false, owner: { login: 'whustafree', avatar_url: 'a', html_url: 'h' } }
  assert.equal(mapRepo(api).description, '')
})

test('mergeReposWithDownloads adjunta downloads solo al repo con release', () => {
  const base = { description: 'd', html_url: 'u', homepage: null, language: null, stargazers_count: 0, forks_count: 0, updated_at: '2026-12-16T00:00:00Z', topics: [], fork: false, archived: false, owner: { login: 'whustafree', avatar_url: 'a', html_url: 'h' } }
  const repos = [{ ...base, id: 1, name: 'con' }, { ...base, id: 2, name: 'sin' }]
  const releases = { con: { tag_name: 'v1', published_at: '2026-12-16T00:00:00Z', assets: [{ name: 'a.apk', size: 1, browser_download_url: 'u', content_type: 'x' }] }, sin: null }
  const out = mergeReposWithDownloads(repos, releases)
  assert.deepEqual(out.map(r => r.name), ['con', 'sin'])
  assert.equal(out[0].downloads.length, 1)
  assert.deepEqual(out[1].downloads, [])
})

test('formatSize y relativeTime usan formato español', () => {
  assert.equal(formatSize(1048576), '1,0 MB')
  assert.equal(formatSize(1572864), '1,5 MB')
  assert.equal(formatSize(0), '0,0 MB')
  assert.equal(relativeTime('2026-12-16T00:00:00Z', Date.parse('2026-12-16T00:30:00Z')), 'hace 30 min')
  assert.equal(relativeTime('2026-12-16T00:00:00Z', Date.parse('2026-12-16T02:00:00Z')), 'hace 2 h')
  assert.equal(relativeTime('2026-12-14T00:00:00Z', Date.parse('2026-12-16T00:00:00Z')), 'hace 2 d')
})

test('languageColor y deriveCategories', () => {
  assert.equal(languageColor('TypeScript'), '#3178c6')
  assert.equal(languageColor(null), '#64748b')
  const base = { id: 0, name: 'x', description: 'd', html_url: 'u', homepage: null, stargazers_count: 0, forks_count: 0, updated_at: '2026-12-16T00:00:00Z', topics: [], fork: false, archived: false, downloads: [] }
  const repos = [
    { ...base, id: 1, language: 'TypeScript' },
    { ...base, id: 2, language: null },
    { ...base, id: 3, language: 'Kotlin', downloads: [{ name: 'a.apk', size: 1, browser_download_url: 'u', kind: 'apk' as const }] },
  ]
  assert.deepEqual(deriveCategories(repos), ['all', 'downloads', 'Kotlin', 'TypeScript'])
})

test('resolveActiveCategory descarta filtros que ya no existen', () => {
  assert.equal(resolveActiveCategory(['all', 'downloads', 'Kotlin'], 'Kotlin'), 'Kotlin')
  assert.equal(resolveActiveCategory(['all', 'downloads'], 'TypeScript'), 'all')
  assert.equal(resolveActiveCategory(['all', 'downloads'], 'downloads'), 'downloads')
})

test('relativeTime con fecha inválida devuelve cadena vacía', () => {
  assert.equal(relativeTime('no-es-fecha', Date.now()), '')
})
