import { useCountUp } from '../hooks/useCountUp.ts'
import type { Profile } from '../data/github-types.ts'

function Avatar({ profile }: { profile: Profile | null }) {
  const initials = (profile?.name ?? profile?.login ?? 'GS')
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div className="relative mx-auto mb-5 group" style={{ width: 88, height: 88 }}>
      <div
        className="absolute inset-0 rounded-full animate-spin-slow"
        style={{
          background: 'conic-gradient(from 0deg, #38bdf8, #a78bfa, #f472b6, #38bdf8)',
          padding: 3,
          WebkitMask:
            'radial-gradient(farthest-side, transparent calc(100% - 3px), #fff calc(100% - 3px))',
          mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #fff calc(100% - 3px))',
        }}
      />
      <div className="w-full h-full rounded-full bg-deep-900 flex items-center justify-center overflow-hidden relative z-10 transition-transform duration-500 group-hover:scale-105">
        {profile?.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt={profile.name ?? profile.login}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-xl font-semibold text-slate-300">{initials}</span>
        )}
      </div>
      <div
        className="absolute inset-0 rounded-full animate-pulse-ring"
        style={{
          background: 'linear-gradient(135deg, #38bdf8, #8b5cf6, #f43f5e)',
          opacity: 0.15,
        }}
      />
    </div>
  )
}

export function Header({ profile, total }: { profile: Profile | null; total: number }) {
  const count = useCountUp(total)
  const profileUrl = profile?.html_url ?? 'https://github.com/whustafree'
  const title = profile?.name ?? profile?.login ?? 'whustafree'

  return (
    <header className="text-center mb-7">
      <Avatar profile={profile} />

      <h1 className="text-2xl font-bold tracking-tight gradient-text inline-block">
        {title}
      </h1>

      <p className="text-sm text-slate-400 font-medium mt-1">
        {profile?.bio && <span>{profile.bio} · </span>}
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sky-400/80 hover:text-sky-300 transition-colors no-underline"
        >
          GitHub
        </a>
        {' · '}
        <span className="tabular-nums">{count} repos</span>
      </p>

      <div className="mt-3">
        <span className="status-dot w-2 h-2 rounded-full bg-emerald-400 inline-block mr-1.5" />
        <span className="text-[11px] text-emerald-400/70 font-medium tracking-wide uppercase">
          Actualizado automáticamente
        </span>
      </div>
    </header>
  )
}
