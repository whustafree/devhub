import { useState, useEffect, useRef, useCallback } from 'react'
import { projects, type Project } from './data/projects'

type Category = string | 'all'

// ==============================
//            HOOKS
// ==============================

/** Smooth mouse position (0..1) with lerp for trailing effect */
function useSmoothMouse() {
  const pos = useRef({ x: 0.5, y: 0.5 })
  const [smooth, setSmooth] = useState({ x: 0.5, y: 0.5 })
  const raf = useRef<number | null>(null)

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pos.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      }
    }

    const tick = () => {
      setSmooth(prev => ({
        x: prev.x + (pos.current.x - prev.x) * 0.06,
        y: prev.y + (pos.current.y - prev.y) * 0.06,
      }))
      raf.current = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    raf.current = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('mousemove', onMove)
      if (raf.current) cancelAnimationFrame(raf.current)
    }
  }, [])

  return smooth
}

/** Count-up animation */
function useCountUp(target: number, duration = 1500): number {
  const [count, setCount] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    let startTime: number | null = null

    const tick = (time: number) => {
      if (!startTime) startTime = time
      const p = Math.min((time - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.floor(eased * target))
      if (p < 1) requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
  }, [target, duration])

  return count
}

/** IntersectionObserver – fires once */
function useOnceVisible(ref: React.RefObject<Element | null>, threshold = 0.1): boolean {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || visible) return
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true)
          obs.unobserve(el)
        }
      },
      { threshold },
    )
    obs.observe(el)
    return () => obs.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref])

  return visible
}

// ==============================
//          COMPONENTS
// ==============================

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
        size:
          type === 'star'
            ? Math.random() * 3 + 1.5
            : Math.random() * 5 + 2,
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 10,
        duration:
          type === 'shooting'
            ? Math.random() * 4 + 3
            : Math.random() * 6 + 5,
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
        p.type === 'shooting' ? (            <div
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

/* ─── Avatar ─── */
function Avatar() {
  return (
    <div className="relative mx-auto mb-5 group" style={{ width: 88, height: 88 }}>
      {/* Rotating gradient ring */}
      <div
        className="absolute inset-0 rounded-full animate-spin-slow"
        style={{
          background:
            'conic-gradient(from 0deg, #38bdf8, #a78bfa, #f472b6, #38bdf8)',
          padding: 3,
          WebkitMask:
            'radial-gradient(farthest-side, transparent calc(100% - 3px), #fff calc(100% - 3px))',
          mask:
            'radial-gradient(farthest-side, transparent calc(100% - 3px), #fff calc(100% - 3px))',
        }}
      />

      {/* Avatar body */}
      <div className="w-full h-full rounded-full bg-deep-900 flex items-center justify-center overflow-hidden relative z-10 transition-transform duration-500 group-hover:scale-105">
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      </div>

      {/* Pulse ring */}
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

/* ─── Status Badge ─── */
function StatusBadge({ delay }: { delay: number }) {
  return (
    <div
      className="flex items-center justify-center gap-1.5 mt-3"
      style={{
        opacity: 0,
        animation: `fade-in-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
      }}
    >
      <span
        className="status-dot w-2 h-2 rounded-full bg-emerald-400 inline-block"
      />
      <span className="text-[11px] text-emerald-400/70 font-medium tracking-wide uppercase">
        Disponible para proyectos
      </span>
    </div>
  )
}

/* ─── Category Filter ─── */
function CategoryFilter({
  categories,
  active,
  onChange,
}: {
  categories: Category[]
  active: Category
  onChange: (c: Category) => void
}) {
  return (
    <div className="flex flex-wrap justify-center gap-1.5 mb-6">
      {categories.map((cat, i) => {
        const isActive = cat === active
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            className="relative px-3.5 py-1.5 rounded-full text-[12px] font-medium tracking-wide
                       transition-all duration-300 select-none"
            style={{
              opacity: 0,
              animation: `fade-in-up 0.4s cubic-bezier(0.22,1,0.36,1) ${0.4 + i * 0.06}s both`,
              background: isActive
                ? 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(167,139,250,0.2))'
                : 'rgba(255,255,255,0.04)',
              border: `1px solid ${
                isActive ? 'rgba(56,189,248,0.4)' : 'rgba(255,255,255,0.06)'
              }`,
              color: isActive ? '#e2e8f0' : '#64748b',
            }}
          >
            {cat === 'all' ? 'Todos' : cat}
          </button>
        )
      })}
    </div>
  )
}

/* ─── Animated Counter ─── */
function AnimatedCounter({ target, label }: { target: number; label: string }) {
  const count = useCountUp(target)
  const ref = useRef<HTMLSpanElement>(null)
  const visible = useOnceVisible(ref)

  return (
    <span ref={ref} className="tabular-nums">
      {visible ? count : 0} {label}
    </span>
  )
}

/* ─── Link Button (Linktree-style) ─── */
function LinkButton({
  project,
  index,
  mounted,
}: {
  project: Project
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

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block no-underline perspective-[800px]"
      style={{
        animation: `link-fade-in 0.5s cubic-bezier(0.22,1,0.36,1) ${index * 0.07 + 0.5}s both`,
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
        {/* Glow behind card */}
        <div
          className="absolute -inset-1 rounded-2xl blur-xl transition-all duration-500"
          style={{
            background: `linear-gradient(135deg, ${project.gradientFrom}, ${project.gradientTo})`,
            opacity: isHovered ? 0.35 : 0,
            transform: isHovered ? 'scale(1.05)' : 'scale(0.95)',
          }}
        />

        {/* Card */}
        <div
          className="relative rounded-2xl px-5 py-4 flex items-center gap-4
                     transition-all duration-300 cursor-pointer overflow-hidden"
          style={{
            background: isHovered
              ? `linear-gradient(135deg, ${project.gradientFrom}18, ${project.gradientTo}0a)`
              : 'rgba(255,255,255,0.03)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: `1px solid ${
              isHovered ? `${project.gradientFrom}66` : 'rgba(255,255,255,0.06)'
            }`,
            boxShadow: isHovered
              ? `0 8px 32px rgba(0,0,0,0.35), 0 0 0 1px ${project.gradientFrom}22`
              : '0 2px 8px rgba(0,0,0,0.2)',
          }}
        >
          {/* Shine overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{
              background:
                'linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.05) 45%, transparent 55%)',
            }}
          />

          {/* Icon */}
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0
                       transition-all duration-300"
            style={{
              background: `linear-gradient(135deg, ${project.gradientFrom}33, ${project.gradientTo}22)`,
              border: `1px solid ${project.gradientFrom}33`,
              transform: isHovered
                ? 'scale(1.1) rotate(-3deg)'
                : 'scale(1) rotate(0deg)',
              boxShadow: isHovered
                ? `0 4px 12px ${project.gradientFrom}33`
                : 'none',
            }}
          >
            {project.icon}
          </div>

          {/* Text */}
          <div className="flex-1 min-w-0">
            <h3
              className="font-semibold text-[15px] leading-tight transition-colors duration-200"
              style={{ color: isHovered ? project.gradientFrom : '#e2e8f0' }}
            >
              {project.name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-tight line-clamp-1">
              {project.description}
            </p>
          </div>

          {/* Arrow */}
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0
                       transition-all duration-300"
            style={{
              background: isHovered
                ? `${project.gradientFrom}22`
                : 'rgba(255,255,255,0.03)',
              border: `1px solid ${
                isHovered
                  ? `${project.gradientFrom}44`
                  : 'rgba(255,255,255,0.06)'
              }`,
              transform: isHovered ? 'translateX(3px)' : 'translateX(0)',
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke={isHovered ? project.gradientFrom : '#475569'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-300"
              style={{
                transform: isHovered ? 'translateX(1px)' : 'translateX(0)',
              }}
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </div>
        </div>
      </div>
    </a>
  )
}

// ==============================
//          MAIN APP
// ==============================
export default function App() {
  const [mounted, setMounted] = useState(false)
  const [category, setCategory] = useState<Category>('all')

  useEffect(() => {
    setMounted(true)
  }, [])

  // Derive categories from data
  const categories: Category[] = [
    'all',
    ...Array.from(new Set(projects.map(p => p.category))),
  ]

  const filtered =
    category === 'all'
      ? projects
      : projects.filter(p => p.category === category)

  const totalViews = projects.length

  if (projects.length === 0) {
    return (
      <div className="animated-bg min-h-dvh safe-top safe-bottom flex items-center justify-center">
        <p className="text-slate-400 text-lg">No hay proyectos aún</p>
      </div>
    )
  }

  return (
    <div className="animated-bg min-h-dvh safe-top safe-bottom overflow-x-hidden relative">
      {/* Background layers */}
      <Spotlight />
      <Particles />

      {/* Content */}
      <div
        className="max-w-sm mx-auto px-5 py-10 relative z-10"
        style={{
          opacity: mounted ? 1 : 0,
          transition: 'opacity 0.8s ease',
        }}
      >
        {/* ══════  PROFILE  ══════ */}
        <header className="text-center mb-7">
          <Avatar />

          <h1
            className="text-2xl font-bold tracking-tight gradient-text inline-block"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition:
                'all 0.6s cubic-bezier(0.22,1,0.36,1) 0.15s',
            }}
          >
            Gustavo Soto
          </h1>

          <p
            className="text-sm text-slate-400 font-medium mt-1"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition:
                'all 0.6s cubic-bezier(0.22,1,0.36,1) 0.25s',
            }}
          >
            Desarrollador web ·{' '}
            <AnimatedCounter target={totalViews} label="proyectos" />
          </p>

          {/* Status */}
          <StatusBadge delay={0.35} />

          {/* Social handles */}
          <div
            className="flex items-center justify-center gap-3 mt-4"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition:
                'all 0.6s cubic-bezier(0.22,1,0.36,1) 0.4s',
            }}
          >
            {/* GitHub */}
            <a
              href="https://github.com/whustafree"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative w-10 h-10 rounded-full flex items-center justify-center
                         transition-all duration-300"
              style={{ background: 'rgba(255,255,255,0.05)' }}
              aria-label="GitHub"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="#94a3b8"
                className="transition-all duration-300 group-hover:fill-white"
              >
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              {/* Tooltip */}
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md text-[10px] font-medium
                             opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap
                             bg-deep-700 text-slate-300">
                GitHub
              </span>
            </a>

            {/* Instagram */}
            <a
              href="https://instagram.com/whustafree"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative w-10 h-10 rounded-full flex items-center justify-center
                         transition-all duration-300"
              style={{ background: 'rgba(255,255,255,0.05)' }}
              aria-label="Instagram"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-all duration-300 group-hover:stroke-[url(#ig-gradient)]"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="5" />
                <circle cx="17.5" cy="6.5" r="1.5" fill="#94a3b8" stroke="none" className="transition-all duration-300 group-hover:fill-[url(#ig-gradient)]" />
              </svg>
              <svg width="0" height="0" className="absolute">
                <defs>
                  <linearGradient id="ig-gradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f58529" />
                    <stop offset="50%" stopColor="#dd2a7b" />
                    <stop offset="100%" stopColor="#8134af" />
                  </linearGradient>
                </defs>
              </svg>
              {/* Tooltip */}
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md text-[10px] font-medium
                             opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap
                             bg-deep-700 text-slate-300">
                Instagram
              </span>
            </a>
          </div>
        </header>

        {/* ══════  CATEGORY FILTER  ══════ */}
        <CategoryFilter
          categories={categories}
          active={category}
          onChange={setCategory}
        />

        {/* ══════  PROJECT LINKS  ══════ */}
        <div className="space-y-3">
          {filtered.map((project, i) => (
            <LinkButton
              key={project.id}
              project={project}
              index={i}
              mounted={mounted}
            />
          ))}
        </div>

        {/* ══════  FOOTER  ══════ */}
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

      {/* ── Inline keyframes ── */}
      <style>{`
        @keyframes link-fade-in {
          0% { opacity: 0; transform: translateY(16px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes pulse-ring {
          0%, 100% { transform: scale(1); opacity: 0.15; }
          50% { transform: scale(1.2); opacity: 0.03; }
        }
        .animate-pulse-ring {
          animation: pulse-ring 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
