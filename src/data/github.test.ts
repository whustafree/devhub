import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fetchJson, fetchAllFromGitHub } from './github.ts'

test('fetchJson usa timeout y rechaza respuestas no ok', async () => {
  const original = globalThis.fetch
  try {
    let sawSignal = false
    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      sawSignal = init?.signal instanceof AbortSignal
      return new Response('{"ok":true}', {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }) as typeof fetch

    const data = await fetchJson<{ ok: boolean }>('https://example.test')
    assert.equal(data.ok, true)
    assert.equal(sawSignal, true)

    globalThis.fetch = (async () => new Response('{}', { status: 403 })) as typeof fetch
    await assert.rejects(() => fetchJson('https://example.test'), /403/)
  } finally {
    globalThis.fetch = original
  }
})

test('fetchAllFromGitHub devuelve warning si fallan algunos releases', async () => {
  const original = globalThis.fetch
  const repo = (id: number, name: string) => ({
    id,
    name,
    description: 'd',
    html_url: 'u',
    homepage: null,
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-12-16T00:00:00Z',
    topics: [],
    fork: false,
    archived: false,
    owner: { login: 'whustafree', avatar_url: 'a', html_url: 'h' },
  })
  try {
    globalThis.fetch = (async (url: string | URL | Request) => {
      const value = String(url)
      if (value.endsWith('/users/whustafree')) {
        return Response.json({
          login: 'whustafree',
          name: 'G',
          bio: null,
          avatar_url: 'a',
          html_url: 'h',
          public_repos: 2,
        })
      }
      if (value.includes('/users/whustafree/repos')) {
        return Response.json([repo(1, 'uno'), repo(2, 'dos')])
      }
      if (value.includes('/repos/whustafree/uno/releases')) {
        return Response.json([
          {
            tag_name: 'v1',
            published_at: '2026-12-16T00:00:00Z',
            assets: [
              { name: 'a.apk', size: 1, browser_download_url: 'x', content_type: 'y' },
            ],
          },
        ])
      }
      return new Response('{}', { status: 403 })
    }) as typeof fetch

    const out = await fetchAllFromGitHub()
    assert.equal(out.repos.length, 2)
    assert.equal(out.repos[0].downloads.length, 1)
    assert.match(out.warning ?? '', /1 de 2/)
  } finally {
    globalThis.fetch = original
  }
})
