import { useEffect, useRef, useState } from 'react'
import { mergeReposWithDownloads } from './github-map.ts'
import { createLoader, REFRESH_THROTTLE_MS } from './github-loader.ts'
import type { LoadResult } from './github-loader.ts'
import type {
  ApiProfile,
  ApiRelease,
  ApiRepo,
  Profile,
  RepoWithDownloads,
} from './github-types.ts'

const USER = 'whustafree'
const API = 'https://api.github.com'

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json' },
  })
  if (!response.ok) throw new Error(`GitHub API respondió ${response.status}`)
  return (await response.json()) as T
}

export async function fetchAllFromGitHub(): Promise<{
  repos: RepoWithDownloads[]
  profile: Profile
}> {
  const [profile, apiRepos] = await Promise.all([
    getJson<ApiProfile>(`${API}/users/${USER}`),
    getJson<ApiRepo[]>(
      `${API}/users/${USER}/repos?per_page=100&sort=updated&type=owner`,
    ),
  ])

  const entries = await Promise.all(
    apiRepos.map(async repo => {
      try {
        const releases = await getJson<ApiRelease[]>(
          `${API}/repos/${USER}/${repo.name}/releases?per_page=1`,
        )
        return [repo.name, releases[0] ?? null] as const
      } catch {
        return [repo.name, null] as const
      }
    }),
  )

  return {
    repos: mergeReposWithDownloads(
      apiRepos,
      Object.fromEntries(entries) as Record<string, ApiRelease | null>,
    ),
    profile,
  }
}

export interface ReposState {
  data: RepoWithDownloads[]
  profile: Profile | null
  status: 'loading' | 'ready'
  fromCache: boolean
  error: string | null
  refresh: () => void
}

export function useRepos(): ReposState {
  const [state, setState] = useState<Omit<ReposState, 'refresh'>>({
    data: [],
    profile: null,
    status: 'loading',
    fromCache: false,
    error: null,
  })
  const apply = (result: LoadResult) => {
    setState({
      data: result.data,
      profile: result.profile,
      status: 'ready',
      fromCache: result.fromCache,
      error: result.error,
    })
  }
  const applyRef = useRef(apply)
  applyRef.current = apply
  const loaderRef = useRef<ReturnType<typeof createLoader> | null>(null)
  if (!loaderRef.current) {
    loaderRef.current = createLoader({
      fetchAll: fetchAllFromGitHub,
      storage: localStorage,
      onUpdate: result => applyRef.current(result),
    })
  }
  const lastRefresh = useRef(0)

  useEffect(() => {
    let alive = true
    const apply = (result: LoadResult) => {
      if (!alive) return
      setState({
        data: result.data,
        profile: result.profile,
        status: 'ready',
        fromCache: result.fromCache,
        error: result.error,
      })
    }
    const fail = (error: unknown) => {
      if (!alive) return
      setState(current => ({
        ...current,
        status: 'ready',
        error: error instanceof Error ? error.message : String(error),
      }))
    }
    loaderRef.current!.load().then(apply, fail)
    return () => {
      alive = false
    }
  }, [])

  const refresh = () => {
    const now = Date.now()
    if (now - lastRefresh.current < REFRESH_THROTTLE_MS) return
    lastRefresh.current = now
    const notify = (state: Omit<ReposState, 'refresh'>) => setState(state)
    loaderRef.current!
      .load(true)
      .then(result =>
        notify({
          data: result.data,
          profile: result.profile,
          status: 'ready',
          fromCache: result.fromCache,
          error: result.error,
        }),
      )
      .catch(error =>
        setState(current => ({
          ...current,
          status: 'ready',
          error: error instanceof Error ? error.message : String(error),
        })),
      )
  }

  return { ...state, refresh }
}
