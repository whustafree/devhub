import { useCountUp } from '../hooks/useCountUp.ts'
import type { RepoStats } from '../data/stats.ts'

function StatCard({ value, label, color }: { value: number; label: string; color: string }) {
  const count = useCountUp(value)
  return (
    <div
      className="rounded-xl p-3"
      style={{
        background: 'rgba(255,255,255,.05)',
        border: '1px solid rgba(255,255,255,.08)',
      }}
    >
      <div className="text-2xl font-black tabular-nums" style={{ color }}>
        {count}
      </div>
      <div className="text-[8px] uppercase tracking-wider text-zinc-400 mt-0.5">
        {label}
      </div>
    </div>
  )
}

export function StatsGrid({
  stats,
  educationCount,
  achievementsCount,
}: {
  stats: RepoStats
  educationCount: number
  achievementsCount: number
}) {
  return (
    <section className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-12">
      <StatCard value={stats.repoCount} label="Proyectos" color="#a78bfa" />
      <StatCard value={stats.downloadCount} label="Descargas" color="#f472b6" />
      <StatCard value={educationCount} label="Estudios" color="#fb923c" />
      <StatCard value={achievementsCount} label="Logros" color="#22d3ee" />
    </section>
  )
}
