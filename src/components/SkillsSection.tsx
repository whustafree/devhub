import { profile } from '../data/profile.ts'
import { SectionTitle } from './SectionTitle.tsx'

export function SkillsSection() {
  return (
    <section id="conocimientos" className="mb-12">
      <SectionTitle label="Conocimientos técnicos" accent="#22d3ee" />
      <div className="grid gap-2 sm:grid-cols-2">
        {profile.skills.map(skill => (
          <div
            key={skill.title}
            className="rounded-xl p-4"
            style={{
              background: 'rgba(255,255,255,.05)',
              border: '1px solid rgba(255,255,255,.08)',
            }}
          >
            <div className="font-extrabold text-[12px] text-white mb-1">
              {skill.title}
            </div>
            <div className="text-[11px] text-zinc-400 leading-relaxed">
              {skill.description}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
