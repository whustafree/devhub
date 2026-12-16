import { profile } from '../data/profile.ts'

const LINKS: ReadonlyArray<readonly [string, string]> = [
  ['#inicio', 'Inicio'],
  ['#proyectos', 'Proyectos'],
  ['#estudios', 'Estudios'],
  ['#experiencia', 'Experiencia'],
  ['#conocimientos', 'Conocimientos'],
  ['#logros', 'Logros'],
  ['#contacto', 'Contacto'],
]

export function Nav({
  onShowCv,
  activeSection,
}: {
  onShowCv: () => void
  activeSection: string
}) {
  const brand = profile.shortName
    .split(/\s+/)
    .map(word => word.toUpperCase())
    .join('.')

  return (
    <nav className="flex flex-wrap items-center justify-between gap-2 mb-10">
      <a
        href="#inicio"
        className="font-black text-[15px] tracking-tight text-white no-underline shrink-0"
      >
        <span
          style={{
            background: 'linear-gradient(100deg,#a78bfa,#f472b6 55%,#fb923c)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {brand}
        </span>
      </a>
      <div className="flex flex-wrap items-center justify-end gap-x-2.5 gap-y-1.5 text-[9px] sm:text-[10px] text-zinc-400">
        {LINKS.map(([href, label]) => {
          const isActive = href === `#${activeSection}`
          return (
            <a
              key={href}
              href={href}
              aria-current={isActive ? 'true' : undefined}
              className={`no-underline transition-colors ${
                isActive ? 'text-white font-bold' : 'hover:text-white'
              }`}
            >
              {label}
            </a>
          )
        })}
        <button
          type="button"
          onClick={onShowCv}
          className="font-bold text-[10px] px-3 py-1 rounded-full border-0 cursor-pointer"
          style={{
            background: 'linear-gradient(100deg,#a78bfa,#f472b6 55%,#fb923c)',
            color: '#09090f',
          }}
        >
          CV
        </button>
      </div>
    </nav>
  )
}
