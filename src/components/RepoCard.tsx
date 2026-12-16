import { useCallback, useRef, useState } from 'react'
import { formatSize, languageColor, relativeTime } from '../data/github-map.ts'
import type { DownloadKind, RepoWithDownloads } from '../data/github-types.ts'

const KIND_ICON: Record<DownloadKind, string> = {
  apk: '📱',
  exe: '🖥️',
  msi: '🖥️',
  aab: '📦',
  flatpak: '📦',
  appimage: '📦',
  deb: '📦',
  dmg: '🍎',
}

function openExternal(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer')
}

export function RepoCard({
  repo,
  index,
  mounted,
}: {
  repo: RepoWithDownloads
  index: number
  mounted: boolean
}) {
  const [isHovered, setIsHovered] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: x * 8, y: y * -8 })
  }, [])

  const handleMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 })
    setIsHovered(false)
  }, [])

  if (!mounted) return null

  const color = languageColor(repo.language)
  const secondary = '#a78bfa'

  return (
    <div
      className="group perspective-[800px] cursor-pointer"
      style={{
        animation: `link-fade-in 0.5s cubic-bezier(0.22,1,0.36,1) ${index * 0.07 + 0.5}s both`,
      }}
      role="link"
      tabIndex={0}
      onClick={() => openExternal(repo.html_url)}
      onKeyDown={e => {
        if (e.key === 'Enter') openExternal(repo.html_url)
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        className="relative"
        style={{
          transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
          transition: isHovered
            ? 'transform 0.08s ease-out'
            : 'transform 0.4s cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        <div
          className="absolute -inset-1 rounded-2xl blur-xl transition-all duration-500"
          style={{
            background: `linear-gradient(135deg, ${color}, ${secondary})`,
            opacity: isHovered ? 0.3 : 0,
            transform: isHovered ? 'scale(1.05)' : 'scale(0.95)',
          }}
        />

        <div
          className="relative rounded-2xl px-5 py-4 transition-all duration-300 overflow-hidden"
          style={{
            background: isHovered
              ? `linear-gradient(135deg, ${color}18, ${secondary}0a)`
              : 'rgba(255,255,255,0.03)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: `1px solid ${isHovered ? `${color}66` : 'rgba(255,255,255,0.06)'}`,
            boxShadow: isHovered
              ? `0 8px 32px rgba(0,0,0,0.35), 0 0 0 1px ${color}22`
              : '0 2px 8px rgba(0,0,0,0.2)',
          }}
        >
          <div className="flex items-start gap-4">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-base shrink-0 transition-all duration-300"
              style={{
                background: `linear-gradient(135deg, ${color}33, ${secondary}22)`,
                border: `1px solid ${color}33`,
                transform: isHovered ? 'scale(1.1) rotate(-3deg)' : 'scale(1)',
              }}
            >
              {repo.fork ? '🍴' : '📁'}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  className="font-semibold text-[15px] leading-tight transition-colors duration-200"
                  style={{ color: isHovered ? color : '#e2e8f0' }}
                >
                  {repo.name}
                </h3>
                {repo.archived && (
                  <span className="text-[10px] uppercase tracking-wide text-slate-500 border border-slate-600/40 rounded px-1.5 py-0.5">
                    archivado
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-snug line-clamp-2">
                {repo.description || 'Sin descripción'}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[10px] text-slate-500">
                {repo.language && (
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                    {repo.language}
                  </span>
                )}
                <span>★ {repo.stargazers_count}</span>
                <span>⑂ {repo.forks_count}</span>
                <span>{relativeTime(repo.updated_at, Date.now())}</span>
              </div>

              {repo.topics.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {repo.topics.slice(0, 4).map(topic => (
                    <span
                      key={topic}
                      className="text-[9px] text-sky-300/70 bg-sky-400/10 border border-sky-400/15 rounded px-1.5 py-0.5"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {repo.downloads.length > 0 && (
            <div
              className="mt-3 pt-3 border-t border-white/5"
              onClick={e => e.stopPropagation()}
            >
              <p className="text-[10px] uppercase tracking-wider text-slate-600 mb-2">
                Descargas
              </p>
              <div className="space-y-1.5">
                {repo.downloads.map(download => (
                  <a
                    key={download.browser_download_url}
                    href={download.browser_download_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="flex items-center gap-2 w-full rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300 hover:bg-white/5 hover:text-white transition-colors no-underline"
                    style={{ background: 'rgba(255,255,255,0.025)' }}
                  >
                    <span>{KIND_ICON[download.kind]}</span>
                    <span className="flex-1 min-w-0 truncate">{download.name}</span>
                    <span className="text-slate-500 shrink-0 tabular-nums">
                      {formatSize(download.size)}
                    </span>
                    <span className="text-sky-400 shrink-0">↓</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {repo.homepage && (
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                openExternal(repo.homepage!)
              }}
              className="mt-3 text-[11px] text-sky-400/70 hover:text-sky-300 transition-colors bg-transparent border-0 p-0 cursor-pointer"
            >
              Ver demo ↗
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
