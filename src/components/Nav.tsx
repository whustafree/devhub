const LINKS: ReadonlyArray<readonly [string, string]> = [
  ['#inicio', 'Inicio'],
  ['#proyectos', 'Proyectos'],
  ['#estudios', 'Estudios'],
  ['#experiencia', 'Experiencia'],
  ['#conocimientos', 'Conocimientos'],
  ['#logros', 'Logros'],
  ['#contacto', 'Contacto'],
]

export function Nav({ onShowCv }: { onShowCv: () => void }) {
  return (
    <nav className="flex items-center justify-between gap-3 mb-10">
      <a
        href="#inicio"
        className="font-black text-[15px] tracking-tight text-white no-underline shrink-0"
      >
        GUSTAVO<span style={{ color: '#a78bfa' }}>.</span>SOTO
      </a>
      <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1.5 text-[10px] text-zinc-400">
        {LINKS.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="hover:text-white transition-colors no-underline"
          >
            {label}
          </a>
        ))}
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
