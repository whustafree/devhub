import type { Profile, RepoWithDownloads } from './github-types.ts'

export const CACHE_KEY = 'devhub:repos:v1'
export const CACHE_TTL_MS = 30 * 60 * 1000
export const REFRESH_THROTTLE_MS = 60_000

export interface KeyValueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export interface CachedData {
  savedAt: number
  data: RepoWithDownloads[]
  profile: Profile | null
}

export interface LoadResult {
  data: RepoWithDownloads[]
  profile: Profile | null
  fromCache: boolean
  error: string | null
  warning: string | null
}

export interface LoaderDeps {
  fetchAll: () => Promise<{
    repos: RepoWithDownloads[]
    profile: Profile
    warning?: string | null
  }>
  storage: KeyValueStorage
  now?: () => number
  onUpdate?: (result: LoadResult) => void
}

export function createCache(
  storage: KeyValueStorage,
  now: () => number = Date.now,
): { read(): CachedData | null; write(value: CachedData): void } {
  return {
    read() {
      try {
        const raw = storage.getItem(CACHE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw) as CachedData
        if (
          !parsed ||
          !Array.isArray(parsed.data) ||
          typeof parsed.savedAt !== 'number' ||
          !parsed.data.every(
            (item: unknown) =>
              !!item &&
              typeof item === 'object' &&
              typeof (item as { name?: unknown }).name === 'string' &&
              Array.isArray((item as { downloads?: unknown }).downloads),
          )
        ) {
          return null
        }
        if (now() - parsed.savedAt > CACHE_TTL_MS) return null
        return parsed
      } catch {
        return null
      }
    },
    write(value) {
      storage.setItem(CACHE_KEY, JSON.stringify(value))
    },
  }
}

export function createLoader(deps: LoaderDeps): { load(force?: boolean): Promise<LoadResult> } {
  const now = deps.now ?? Date.now
  const cache = createCache(deps.storage, now)
  let inFlight: Promise<LoadResult> | null = null

  async function run(force: boolean): Promise<LoadResult> {
    const cached = cache.read()
    if (!force && cached) {
      return {
        data: cached.data,
        profile: cached.profile,
        fromCache: true,
        error: null,
        warning: null,
      }
    }
    try {
      const { repos, profile, warning } = await deps.fetchAll()
      cache.write({ savedAt: now(), data: repos, profile })
      return {
        data: repos,
        profile,
        fromCache: false,
        error: null,
        warning: warning ?? null,
      }
    } catch (error) {
      if (cached) {
        return {
          data: cached.data,
          profile: cached.profile,
          fromCache: true,
          error: error instanceof Error ? error.message : String(error),
          warning: null,
        }
      }
      throw error
    }
  }

  function revalidateInBackground(): void {
    if (inFlight) return
    const cached = cache.read()
    inFlight = deps
      .fetchAll()
      .then(({ repos, profile, warning }) => {
        const result: LoadResult = {
          data: repos,
          profile,
          fromCache: false,
          error: null,
          warning: warning ?? null,
        }
        cache.write({ savedAt: now(), data: repos, profile })
        deps.onUpdate?.(result)
        return result
      })
      .catch(error => {
        const message = error instanceof Error ? error.message : String(error)
        const result: LoadResult = {
          data: cached?.data ?? [],
          profile: cached?.profile ?? null,
          fromCache: true,
          error: message,
          warning: null,
        }
        deps.onUpdate?.(result)
        return result
      })
      .finally(() => {
        inFlight = null
      })
  }

  return {
    load(force = false) {
      if (!force) {
        const cached = cache.read()
        if (cached) {
          revalidateInBackground()
          return Promise.resolve({
            data: cached.data,
            profile: cached.profile,
            fromCache: true,
            error: null,
            warning: null,
          })
        }
      }
      if (!inFlight) {
        inFlight = run(force).finally(() => {
          inFlight = null
        })
      }
      return inFlight
    },
  }
}
