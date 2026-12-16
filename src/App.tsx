import { useEffect, useRef, useState } from 'react'
import { useRepos } from './data/github.ts'
import { deriveCategories, resolveActiveCategory } from './data/github-map.ts'
import { useSmoothMouse } from './hooks/useSmoothMouse.ts'
import { Header } from './components/Header.tsx'
import { FilterBar } from './components/FilterBar.tsx'
import { RepoCard } from './components/RepoCard.tsx'

/* ─── Spotlight ─── */
function Spotlight() {
  const pos = useSmoothMouse()
  return (
    <div
      className="fixed pointer-events-none z-0"
      style={{
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        background: `radial-gradient(
          circle 500px at ${pos.x * 100}% ${pos.y * 100}%,
          rgba(56, 189, 248, 0.06),
          transparent 60%
        )`,
        transition: 'background 0.15s ease-out',
      }}
    />
  )
}

/* ─── Particles ─── */
function Particles() {
  const items = useRef(
    Array.from({ length: 28 }, (_, i) => {
      const type: 'circle' | 'star' | 'shooting' =
        i < 14 ? 'circle' : i < 22 ? 'star' : 'shooting'
      return {
        id: i,
        type,
        size: type === 'star' ? Math.random() * 3 + 1.5 : Math.random() * 5 + 2,
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 10,
        duration: type === 'shooting' ? Math.random() * 4 + 3 : Math.random() * 6 + 5,
        colors: [
          'rgba(56,189,248,0.25)',
          'rgba(167,139,250,0.25)',
          'rgba(52,211,153,0.2)',
          'rgba(251,113,133,0.18)',
          'rgba(251,191,36,0.18)',
        ],
        skew: type === 'shooting' ? Math.random() * 50 - 25 : 0,
      }
    }),
  ).current

  return (
    <>
      {items.map(p =>
        p.type === 'shooting' ? (
          <div
            key={p.id}
            className="shooting-star"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              transform: `rotate(${p.skew}deg)`,
            }}
          />
        ) : (
          <div
            key={p.id}
            className={p.type === 'star' ? 'star-particle' : 'particle'}
            style={{
              width: p.size,
              height: p.size,
              left: `${p.x}%`,
              top: `${p.y}%`,
              background: p.colors[p.id % p.colors.length],
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            }}
          />
        ),
      )}
    </>
  )
}

/* ─── Skeleton ─── */
function Skeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[0, 1, 2, 3].map(i => (
        <div
          key={i}
          className="rounded-2xl h-20 animate-pulse"
          style={{ background: 'rgba(255,255,255,0.035)' }}
        />
      ))}
    </div>
  )
}

export default function App() {
  const { data, profile, status, fromCache, error, refresh } = useRepos()
  const [category, setCategory] = useState('all')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const categories = deriveCategories(data)
  const active = resolveActiveCategory(categories, category)
  const filtered =
    active === 'downloads'
      ? data.filter(repo => repo.downloads.length > 0)
      : active === 'all'
        ? data
        : data.filter(repo => repo.language === active)

  return (
    <div className="animated-bg min-h-dvh safe-top safe-bottom overflow-x-hidden relative">
      <Spotlight />
      <Particles />

      <div
        className="max-w-md mx-auto px-5 py-10 relative z-10"
        style={{ opacity: mounted ? 1 : 0, transition: 'opacity 0.8s ease' }}
      >
        <Header profile={profile} total={data.length} />

        {status === 'loading' && data.length === 0 && <Skeleton />}

        {data.length > 0 && (
          <>
            <FilterBar categories={categories} active={active} onChange={setCategory} />
            {filtered.length > 0 ? (
              <div className="space-y-3">
                {filtered.map((repo, i) => (
                  <RepoCard key={repo.id} repo={repo} index={i} mounted={mounted} />
                ))}
              </div>
            ) : (
              <p className="text-center text-sm text-slate-500 py-8">
                No hay repositorios para este filtro.
              </p>
            )}
          </>
        )}

        {status === 'ready' && data.length === 0 && (
          <p className="text-center text-sm text-slate-500 py-10">
            No hay repositorios para mostrar.
          </p>
        )}

        {(error || fromCache) && (
          <div className="mt-5 flex flex-col items-center gap-2">
            <p className="text-[11px] text-center text-slate-500">
              {error
                ? `No se pudo actualizar: ${error}. Mostrando datos guardados.`
                : 'Datos guardados · actualizando en segundo plano…'}
            </p>
            <button
              type="button"
              onClick={refresh}
              className="text-[11px] text-sky-400 border border-sky-400/25 rounded-full px-3 py-1 hover:bg-sky-400/10 transition-colors"
            >
              Actualizar
            </button>
          </div>
        )}

        <footer
          className="text-center mt-10 pb-2"
          style={{
            opacity: mounted ? 1 : 0,
            transition: 'opacity 0.6s ease 0.7s',
          }}
        >
          <p className="text-[11px] text-slate-700 font-medium tracking-wider uppercase flex items-center justify-center gap-1.5">
            Hecho con
            <span className="animated-heart text-[13px]" style={{ color: '#f43f5e' }}>
              ❤️
            </span>
            · 2026
          </p>
        </footer>
      </div>

      <style>{`
        @keyframes link-fade-in {
          0% { opacity: 0; transform: translateY(16px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  )
}
