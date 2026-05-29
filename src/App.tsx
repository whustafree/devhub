import { useState, useEffect, useRef } from 'react'
import { projects, type Project } from './data/projects'

// ---- Floating particles ----
function Particles() {
  const particles = useRef(
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      size: Math.random() * 5 + 2,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 8,
      duration: Math.random() * 5 + 5,
      color: ['rgba(56,189,248,0.15)', 'rgba(167,139,250,0.15)', 'rgba(52,211,153,0.15)', 'rgba(251,113,133,0.12)'][i % 4],
    }))
  ).current

  return (
    <>
      {particles.map(p => (
        <div
          key={p.id}
          className="particle"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </>
  )
}

// ---- Profile Avatar ----
function Avatar() {
  return (
    <div className="relative mx-auto mb-4 group">
      <div className="w-22 h-22 rounded-full flex items-center justify-center relative
                      transition-transform duration-500 group-hover:scale-105"
        style={{
          background: 'linear-gradient(135deg, #38bdf8, #8b5cf6, #f43f5e)',
          padding: '3px',
        }}
      >
        <div className="w-full h-full rounded-full bg-deep-900 flex items-center justify-center overflow-hidden">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
        </div>
      </div>
      {/* Pulse ring */}
      <div className="absolute inset-0 rounded-full animate-pulse-ring"
        style={{
          background: 'linear-gradient(135deg, #38bdf8, #8b5cf6, #f43f5e)',
          opacity: 0.2,
        }}
      />
    </div>
  )
}

// ---- Link Button (Linktree-style) ----
function LinkButton({ project, index }: { project: Project; index: number }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block no-underline"
      style={{
        animation: `link-fade-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${index * 0.07 + 0.4}s both`,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative">
        {/* Glow behind card */}
        <div
          className="absolute -inset-1 rounded-2xl opacity-0 blur-xl transition-all duration-500"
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
            transform: isHovered ? 'translateX(6px) scale(1.01)' : 'translateX(0) scale(1)',
            boxShadow: isHovered
              ? `0 8px 32px rgba(0,0,0,0.3), 0 0 0 1px ${project.gradientFrom}22`
              : '0 2px 8px rgba(0,0,0,0.2)',
          }}
        >
          {/* Shine overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{
              background: `linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.04) 45%, transparent 55%)`,
            }}
          />

          {/* Icon */}
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0
                       transition-all duration-300"
            style={{
              background: `linear-gradient(135deg, ${project.gradientFrom}33, ${project.gradientTo}22)`,
              border: `1px solid ${project.gradientFrom}33`,
              transform: isHovered ? 'scale(1.1) rotate(-3deg)' : 'scale(1) rotate(0deg)',
              boxShadow: isHovered ? `0 4px 12px ${project.gradientFrom}33` : 'none',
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
              background: isHovered ? `${project.gradientFrom}22` : 'rgba(255,255,255,0.03)',
              border: `1px solid ${isHovered ? `${project.gradientFrom}44` : 'rgba(255,255,255,0.06)'}`,
              transform: isHovered ? 'translateX(3px)' : 'translateX(0)',
            }}
          >
            <svg
              width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke={isHovered ? project.gradientFrom : '#475569'}
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              className="transition-all duration-300"
              style={{ transform: isHovered ? 'translateX(1px)' : 'translateX(0)' }}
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

// ---- Main App ----
export default function App() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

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
      <Particles />

      <div
        className="max-w-sm mx-auto px-5 py-10 relative z-10"
        style={{
          opacity: mounted ? 1 : 0,
          transition: 'opacity 0.8s ease',
        }}
      >
        {/* ── Profile Section ── */}
        <header className="text-center mb-8">
          <Avatar />

          <h1
            className="text-2xl font-bold text-white mb-1 tracking-tight"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.15s',
            }}
          >
            Gustavo Soto
          </h1>
          <p
            className="text-sm text-slate-400 font-medium"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.25s',
            }}
          >
            Desarrollador web · {totalViews} proyectos
          </p>

          {/* Social handles row */}
          <div
            className="flex items-center justify-center gap-3 mt-4"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.35s',
            }}
          >
            <a href="https://github.com/whustafree" target="_blank" rel="noopener noreferrer"
              className="w-10 h-10 rounded-full flex items-center justify-center
                         transition-all duration-200 hover:scale-110"
              style={{ background: 'rgba(255,255,255,0.05)', color: '#94a3b8' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
            </a>
            <a href="https://instagram.com/whustafree" target="_blank" rel="noopener noreferrer"
              className="w-10 h-10 rounded-full flex items-center justify-center
                         transition-all duration-200 hover:scale-110"
              style={{ background: 'rgba(255,255,255,0.05)', color: '#94a3b8' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="5" />
                <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
              </svg>
            </a>
          </div>
        </header>

        {/* ── Links Section ── */}
        <div className="space-y-3">
          {projects.map((project, i) => (
            <LinkButton key={project.id} project={project} index={i} />
          ))}
        </div>

        {/* ── Footer ── */}
        <footer
          className="text-center mt-10 pb-2"
          style={{
            opacity: mounted ? 1 : 0,
            transition: 'opacity 0.6s ease 0.6s',
          }}
        >
          <p className="text-[11px] text-slate-700 font-medium tracking-wider uppercase">
            Hecho con ❤️ · 2026
          </p>
        </footer>
      </div>

      {/* ── Inline keyframes ── */}
      <style>{`
        @keyframes link-fade-in {
          0% { opacity: 0; transform: translateY(12px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes pulse-ring {
          0%, 100% { transform: scale(1); opacity: 0.2; }
          50% { transform: scale(1.15); opacity: 0.05; }
        }
        .animate-pulse-ring {
          animation: pulse-ring 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
