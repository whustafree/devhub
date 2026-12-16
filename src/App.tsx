import { useEffect, useRef, useState } from 'react'
import { useRepos } from './data/github.ts'
import { deriveCategories, resolveActiveCategory } from './data/github-map.ts'
import { deriveStats } from './data/stats.ts'
import { profile } from './data/profile.ts'
import { useSmoothMouse } from './hooks/useSmoothMouse.ts'
import { useActiveSection } from './hooks/useActiveSection.ts'
import { Nav } from './components/Nav.tsx'
import { Hero } from './components/Hero.tsx'
import { StatsGrid } from './components/StatsGrid.tsx'
import { SectionTitle } from './components/SectionTitle.tsx'
import { FilterBar } from './components/FilterBar.tsx'
import { RepoCard } from './components/RepoCard.tsx'
import { EducationSection } from './components/EducationSection.tsx'
import { ExperienceSection } from './components/ExperienceSection.tsx'
import { SkillsSection } from './components/SkillsSection.tsx'
import { AchievementsSection } from './components/AchievementsSection.tsx'
import { ContactFooter } from './components/ContactFooter.tsx'
import { CvView } from './components/CvView.tsx'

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
          circle 520px at ${pos.x * 100}% ${pos.y * 100}%,
          rgba(167, 139, 250, 0.08),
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
    Array.from({ length: 24 }, (_, i) => {
      const type: 'circle' | 'star' = i < 16 ? 'circle' : 'star'
      return {
        id: i,
        type,
        size: type === 'star' ? Math.random() * 3 + 1.5 : Math.random() * 5 + 2,
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 10,
        duration: Math.random() * 6 + 5,
        colors: [
          'rgba(167,139,250,0.28)',
          'rgba(244,114,182,0.22)',
          'rgba(251,146,60,0.2)',
          'rgba(34,211,238,0.22)',
        ],
      }
    }),
  ).current

  return (
    <>
      {items.map(p => (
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
      ))}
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
          style={{ background: 'rgba(255,255,255,.04)' }}
        />
      ))}
    </div>
  )
}

const SECTION_IDS = [
  'inicio',
  'proyectos',
  'estudios',
  'experiencia',
  'conocimientos',
  'logros',
  'contacto',
]

export default function App() {
  const {
    data,
    profile: githubProfile,
    status,
    fromCache,
    error,
    warning,
    refresh,
    refreshing,
  } = useRepos()
  const [showCv, setShowCv] = useState(false)
  const [category, setCategory] = useState('all')
  const [mounted, setMounted] = useState(false)
  const activeSection = useActiveSection(SECTION_IDS)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (showCv) {
    return <CvView onClose={() => setShowCv(false)} />
  }

  const categories = deriveCategories(data)
  const active = resolveActiveCategory(categories, category)
  const filtered =
    active === 'downloads'
      ? data.filter(repo => repo.downloads.length > 0)
      : active === 'all'
        ? data
        : data.filter(repo => repo.language === active)
  const stats = deriveStats(data)

  return (
    <div className="min-h-dvh overflow-x-hidden relative" style={{ background: '#09090f' }}>
      <Spotlight />
      <Particles />

      <div
        className="max-w-3xl mx-auto px-5 py-8 relative z-10"
        style={{ opacity: mounted ? 1 : 0, transition: 'opacity 0.8s ease' }}
      >
        <Nav onShowCv={() => setShowCv(true)} activeSection={activeSection} />

        <Hero
          onShowCv={() => setShowCv(true)}
          avatarUrl={githubProfile?.avatar_url}
        />

        <StatsGrid
          stats={stats}
          educationCount={profile.education.length}
          achievementsCount={profile.achievements.length}
        />

        <section id="proyectos" className="mb-12">
          <SectionTitle label="Proyectos · automático desde GitHub" accent="#22d3ee" />

          {status === 'loading' && data.length === 0 && <Skeleton />}

          {data.length > 0 && (
            <>
              <FilterBar
                categories={categories}
                active={active}
                onChange={setCategory}
              />
              {filtered.length > 0 ? (
                <div className="space-y-3">
                  {filtered.map((repo, i) => (
                    <RepoCard key={repo.id} repo={repo} index={i} mounted={mounted} />
                  ))}
                </div>
              ) : (
                <p className="text-center text-sm text-zinc-500 py-8">
                  No hay repositorios para este filtro.
                </p>
              )}
            </>
          )}

          {status === 'ready' && data.length === 0 && (
            <p className="text-center text-sm text-zinc-500 py-8">
              No hay repositorios para mostrar.
            </p>
          )}

          {(error || fromCache) && (
            <div className="mt-5 flex flex-col items-center gap-2">
              <p className="text-[11px] text-center text-zinc-500">
                {error
                  ? data.length > 0
                    ? `No se pudo actualizar: ${error}. Mostrando datos guardados.`
                    : `No se pudieron cargar los repositorios: ${error}.`
                  : 'Datos guardados · actualizando en segundo plano…'}
              </p>
              <button
                type="button"
                onClick={refresh}
                disabled={refreshing}
                className="text-[11px] text-violet-300 border border-violet-400/25 rounded-full px-3 py-1 hover:bg-violet-400/10 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-default"
              >
                {refreshing ? 'Actualizando…' : 'Actualizar'}
              </button>
            </div>
          )}

          {warning && !error && (
            <p className="mt-4 text-[11px] text-amber-400/80 text-center">
              {warning}
            </p>
          )}
        </section>

        <EducationSection />
        <ExperienceSection />
        <SkillsSection />
        <AchievementsSection />
        <ContactFooter onShowCv={() => setShowCv(true)} />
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
