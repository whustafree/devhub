import type { RepoWithDownloads } from './github-types.ts'

export interface RepoStats {
  repoCount: number
  downloadCount: number
  reposWithDownloads: number
}

export function deriveStats(repos: RepoWithDownloads[]): RepoStats {
  let downloadCount = 0
  let reposWithDownloads = 0
  for (const repo of repos) {
    const count = repo.downloads.length
    downloadCount += count
    if (count > 0) reposWithDownloads += 1
  }
  return {
    repoCount: repos.length,
    downloadCount,
    reposWithDownloads,
  }
}
