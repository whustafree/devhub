export interface ApiAsset {
  name: string
  size: number
  browser_download_url: string
  content_type: string
}

export interface ApiRelease {
  tag_name: string
  published_at: string
  assets: ApiAsset[]
}

export interface ApiOwner {
  login: string
  avatar_url: string
  html_url: string
  name?: string | null
  bio?: string | null
}

export interface ApiRepo {
  id: number
  name: string
  description: string | null
  html_url: string
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  updated_at: string
  topics: string[]
  fork: boolean
  archived: boolean
  owner: ApiOwner
}

export interface ApiProfile {
  login: string
  name: string | null
  bio: string | null
  avatar_url: string
  html_url: string
  public_repos: number
}

export type DownloadKind = 'apk' | 'exe' | 'msi' | 'aab' | 'flatpak' | 'appimage' | 'deb' | 'dmg'

export interface Download {
  name: string
  size: number
  browser_download_url: string
  kind: DownloadKind
}

export interface Repo {
  id: number
  name: string
  description: string
  html_url: string
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  updated_at: string
  topics: string[]
  fork: boolean
  archived: boolean
}

export interface RepoWithDownloads extends Repo {
  downloads: Download[]
}

export interface Profile {
  login: string
  name: string | null
  bio: string | null
  avatar_url: string
  html_url: string
  public_repos: number
}
