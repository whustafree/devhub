import { profile } from '../data/profile.ts'
import { SectionTitle } from './SectionTitle.tsx'

export function ExperienceSection() {
  return (
    <section id="experiencia" className="mb-12">
      <SectionTitle label="Experiencia" accent="#fb923c" />
      <div className="flex flex-col gap-8">
        {profile.experienceGroups.map(group => (
          <div key={group.title}>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-3">
              {group.title}
            </h3>
            <div
              className="border-l-2 pl-4 flex flex-col gap-5"
              style={{ borderColor: 'rgba(251,146,60,.3)' }}
            >
              {group.items.map(item => (
                <div key={`${item.role}-${item.organization}`}>
                  <div className="font-extrabold text-[13px] text-white leading-snug">
                    {item.role}
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">
                    {item.organization} · {item.period}
                  </div>
                  {item.bullets.length > 0 && (
                    <ul className="mt-1.5 list-disc pl-4 text-[11px] text-zinc-400 space-y-1 leading-relaxed">
                      {item.bullets.map(bullet => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
