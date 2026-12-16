import { profile } from '../data/profile.ts'
import { SectionTitle } from './SectionTitle.tsx'

const GRADIENTS = [
  'linear-gradient(135deg,rgba(139,92,246,.22),rgba(236,72,153,.12))',
  'linear-gradient(135deg,rgba(251,146,60,.22),rgba(236,72,153,.12))',
  'linear-gradient(135deg,rgba(34,211,238,.2),rgba(139,92,246,.12))',
  'linear-gradient(135deg,rgba(236,72,153,.2),rgba(251,146,60,.12))',
]

const BORDERS = [
  'rgba(167,139,250,.25)',
  'rgba(251,146,60,.25)',
  'rgba(34,211,238,.25)',
  'rgba(236,72,153,.25)',
]

export function AchievementsSection() {
  return (
    <section id="logros" className="mb-12">
      <SectionTitle label="Logros" accent="#f472b6" />
      <div className="grid gap-2 sm:grid-cols-2">
        {profile.achievements.map((achievement, index) => (
          <div
            key={achievement.title}
            className="rounded-xl p-3.5"
            style={{
              background: GRADIENTS[index % GRADIENTS.length],
              border: `1px solid ${BORDERS[index % BORDERS.length]}`,
            }}
          >
            <div className="text-lg">{achievement.icon}</div>
            <div className="font-extrabold text-[11px] text-white mt-1 leading-snug">
              {achievement.title}
            </div>
            <div className="text-[10px] text-zinc-400 mt-1 leading-snug">
              {achievement.description}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
