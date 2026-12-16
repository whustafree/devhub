import { profile } from '../data/profile.ts'

export function Hero({
  onShowCv,
  avatarUrl,
}: {
  onShowCv: () => void
  avatarUrl?: string | null
}) {
  const intro = profile.summary.split('\n\n')[0]

  return (
    <section id="inicio" className="mb-12">
      {avatarUrl && (
        <div
          className="mb-4 w-16 h-16 rounded-full p-[2px]"
          style={{ background: 'linear-gradient(135deg,#a78bfa,#f472b6,#fb923c)' }}
        >
          <img
            src={avatarUrl}
            alt={profile.shortName}
            className="w-full h-full rounded-full object-cover"
            style={{ background: '#09090f' }}
          />
        </div>
      )}

      <div
        className="inline-block text-[9px] font-bold tracking-[0.25em] uppercase mb-3 px-2.5 py-1 rounded-full"
        style={{
          color: '#c4b5fd',
          background: 'rgba(139,92,246,.18)',
          border: '1px solid rgba(139,92,246,.35)',
        }}
      >
        {profile.tagline}
      </div>

      <h1
        className="font-black leading-[0.98] tracking-[-0.04em] text-white"
        style={{ fontSize: 'clamp(42px, 12vw, 64px)' }}
      >
        HOLA, SOY
        <br />
        <span
          style={{
            background: 'linear-gradient(100deg,#a78bfa,#f472b6 55%,#fb923c)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {profile.shortName.toUpperCase()}
        </span>{' '}
        ✦
      </h1>

      <p className="text-sm text-zinc-400 mt-4 max-w-lg leading-relaxed">{intro}</p>

      <div className="flex flex-wrap gap-2 mt-5">
        <button
          type="button"
          onClick={onShowCv}
          className="font-black text-[11px] px-4 py-2 rounded-full border-0 cursor-pointer"
          style={{
            background: 'linear-gradient(100deg,#a78bfa,#f472b6 55%,#fb923c)',
            color: '#09090f',
          }}
        >
          Ver CV
        </button>
        <a
          href="#proyectos"
          className="font-bold text-[11px] px-4 py-2 rounded-full no-underline text-zinc-200"
          style={{
            background: 'rgba(255,255,255,.05)',
            border: '1px solid rgba(255,255,255,.1)',
          }}
        >
          Ver proyectos
        </a>
      </div>
    </section>
  )
}
