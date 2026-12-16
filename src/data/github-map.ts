import type {
  ApiAsset,
  ApiRepo,
  ApiRelease,
  Download,
  DownloadKind,
  Repo,
  RepoWithDownloads,
} from './github-types.ts'

const KIND_BY_EXTENSION: Record<string, DownloadKind> = {
  apk: 'apk',
  exe: 'exe',
  msi: 'msi',
  aab: 'aab',
  flatpak: 'flatpak',
  appimage: 'appimage',
  deb: 'deb',
  dmg: 'dmg',
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Kotlin: '#a97bff',
  Java: '#b07219',
  Python: '#3572A5',
  Dart: '#00B4AB',
  Rust: '#dea584',
  Go: '#00ADD8',
  Shell: '#89e051',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Vue: '#41b883',
  C: '#555555',
  'C++': '#f34b7d',
  CSharp: '#178600',
  Ruby: '#701516',
  PHP: '#4F5D95',
}

const DEFAULT_COLOR = '#64748b'

export function getDownloadKind(name: string): DownloadKind | null {
  const lower = name.toLowerCase()
  const dot = lower.lastIndexOf('.')
  if (dot === -1) return null
  return KIND_BY_EXTENSION[lower.slice(dot + 1)] ?? null
}

export function mapDownloads(assets: ApiAsset[]): Download[] {
  const out: Download[] = []
  for (const asset of assets) {
    const kind = getDownloadKind(asset.name)
    if (!kind) continue
    out.push({
      name: asset.name,
      size: asset.size,
      browser_download_url: asset.browser_download_url,
      kind,
    })
  }
  return out
}

export function mapRepo(api: ApiRepo): Repo {
  return {
    id: api.id,
    name: api.name,
    description: api.description ?? '',
    html_url: api.html_url,
    homepage: api.homepage,
    language: api.language,
    stargazers_count: api.stargazers_count,
    forks_count: api.forks_count,
    updated_at: api.updated_at,
    topics: api.topics ?? [],
    fork: api.fork,
    archived: api.archived,
  }
}

export function mergeReposWithDownloads(
  repos: ApiRepo[],
  releases: Record<string, ApiRelease | null>,
): RepoWithDownloads[] {
  return repos.map(repo => ({
    ...mapRepo(repo),
    downloads: mapDownloads(releases[repo.name]?.assets ?? []),
  }))
}

export function formatSize(bytes: number): string {
  const mb = new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(bytes / 1048576)
  return `${mb} MB`
}

export function relativeTime(iso: string, now: number): string {
  const parsed = Date.parse(iso)
  if (Number.isNaN(parsed)) return ''
  const diff = Math.max(0, now - parsed)
  const minutes = Math.floor(diff / 60000)
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `hace ${hours} h`
  const days = Math.floor(hours / 24)
  if (days < 30) return `hace ${days} d`
  return new Intl.DateTimeFormat('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(iso))
}

export function languageColor(language: string | null): string {
  if (!language) return DEFAULT_COLOR
  return LANGUAGE_COLORS[language] ?? DEFAULT_COLOR
}

export function deriveCategories(repos: RepoWithDownloads[]): string[] {
  const languages = new Set<string>()
  for (const repo of repos) {
    if (repo.language) languages.add(repo.language)
  }
  return [
    'all',
    'downloads',
    ...Array.from(languages).sort((a, b) => a.localeCompare(b)),
  ]
}

export function resolveActiveCategory(categories: string[], active: string): string {
  return categories.includes(active) ? active : 'all'
}
