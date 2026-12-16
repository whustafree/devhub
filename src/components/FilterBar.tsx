export function FilterBar({
  categories,
  active,
  onChange,
}: {
  categories: string[]
  active: string
  onChange: (category: string) => void
}) {
  const label = (category: string) => {
    if (category === 'all') return 'Todos'
    if (category === 'downloads') return 'Con descargas'
    return category
  }

  return (
    <div className="flex flex-wrap justify-center gap-1.5 mb-4">
      {categories.map((category, i) => {
        const isActive = category === active
        return (
          <button
            key={category}
            type="button"
            onClick={() => onChange(category)}
            className="relative px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-all duration-300 select-none cursor-pointer"
            style={{
              animation: `fade-in-up 0.4s cubic-bezier(0.22,1,0.36,1) ${0.1 + i * 0.04}s both`,
              background: isActive
                ? 'linear-gradient(100deg,rgba(167,139,250,.35),rgba(244,114,182,.35),rgba(251,146,60,.28))'
                : 'rgba(255,255,255,.05)',
              border: `1px solid ${isActive ? 'rgba(167,139,250,.6)' : 'rgba(255,255,255,.08)'}`,
              color: isActive ? '#fff' : '#a1a1aa',
            }}
          >
            {label(category)}
          </button>
        )
      })}
    </div>
  )
}
