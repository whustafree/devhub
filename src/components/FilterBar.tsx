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
    <div className="flex flex-wrap justify-center gap-1.5 mb-6">
      {categories.map((category, i) => {
        const isActive = category === active
        return (
          <button
            key={category}
            type="button"
            onClick={() => onChange(category)}
            className="relative px-3.5 py-1.5 rounded-full text-[12px] font-medium tracking-wide transition-all duration-300 select-none"
            style={{
              animation: `fade-in-up 0.4s cubic-bezier(0.22,1,0.36,1) ${0.4 + i * 0.06}s both`,
              background: isActive
                ? 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(167,139,250,0.2))'
                : 'rgba(255,255,255,0.04)',
              border: `1px solid ${isActive ? 'rgba(56,189,248,0.4)' : 'rgba(255,255,255,0.06)'}`,
              color: isActive ? '#e2e8f0' : '#64748b',
            }}
          >
            {label(category)}
          </button>
        )
      })}
    </div>
  )
}
