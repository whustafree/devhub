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
const REQUEST_TIMEOUT_MS = 10_000

export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`GitHub API respondió ${response.status}`)
  return (await response.json()) as T
}

export async function fetchAllFromGitHub(): Promise<{
  repos: RepoWithDownloads[]
  profile: Profile
  warning: string | null
}> {
  const [profile, apiRepos] = await Promise.all([
    fetchJson<ApiProfile>(`${API}/users/${USER}`),
    fetchJson<ApiRepo[]>(
      `${API}/users/${USER}/repos?per_page=100&sort=updated&type=owner`,
    ),
  ])

  let failedReleases = 0
  const entries = await Promise.all(
    apiRepos.map(async repo => {
      try {
        const releases = await fetchJson<ApiRelease[]>(
          `${API}/repos/${USER}/${repo.name}/releases?per_page=1`,
        )
        return [repo.name, releases[0] ?? null] as const
      } catch {
        failedReleases += 1
        return [repo.name, null] as const
      }
    }),
  )

  const warning =
    failedReleases > 0
      ? `${failedReleases} de ${apiRepos.length} descargas de releases no se pudieron cargar (límite de GitHub).`
      : null

  return {
    repos: mergeReposWithDownloads(
      apiRepos,
      Object.fromEntries(entries) as Record<string, ApiRelease | null>,
    ),
    profile,
    warning,
  }
}

export interface ReposState {
  data: RepoWithDownloads[]
  profile: Profile | null
  status: 'loading' | 'ready'
  fromCache: boolean
  error: string | null
  warning: string | null
  refreshing: boolean
  refresh: () => void
}

export function useRepos(): ReposState {
  const [state, setState] = useState<Omit<ReposState, 'refresh'>>({
    data: [],
    profile: null,
    status: 'loading',
    fromCache: false,
    error: null,
    warning: null,
    refreshing: false,
  })
  const apply = (result: LoadResult) => {
    setState({
      data: result.data,
      profile: result.profile,
      status: 'ready',
      fromCache: result.fromCache,
      error: result.error,
      warning: result.warning,
      refreshing: false,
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
  const refreshingRef = useRef(false)

  useEffect(() => {
    let alive = true
    const applyLocal = (result: LoadResult) => {
      if (!alive) return
      setState({
        data: result.data,
        profile: result.profile,
        status: 'ready',
        fromCache: result.fromCache,
        error: result.error,
        warning: result.warning,
        refreshing: false,
      })
    }
    const fail = (error: unknown) => {
      if (!alive) return
      setState(current => ({
        ...current,
        status: 'ready',
        error: error instanceof Error ? error.message : String(error),
        warning: null,
        refreshing: false,
      }))
    }
    loaderRef.current!.load().then(applyLocal, fail)
    return () => {
      alive = false
    }
  }, [])

  const refresh = () => {
    const now = Date.now()
    if (refreshingRef.current || now - lastRefresh.current < REFRESH_THROTTLE_MS) {
      return
    }
    refreshingRef.current = true
    setState(current => ({ ...current, refreshing: true }))
    loaderRef
      .current!.load(true)
      .then(result => {
        if (!result.error) lastRefresh.current = Date.now()
        refreshingRef.current = false
        applyRef.current(result)
      })
      .catch(error => {
        refreshingRef.current = false
        setState(current => ({
          ...current,
          status: 'ready',
          error: error instanceof Error ? error.message : String(error),
          refreshing: false,
        }))
      })
  }

  return { ...state, refresh }
}
