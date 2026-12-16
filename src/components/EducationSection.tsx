import { profile } from '../data/profile.ts'
import { SectionTitle } from './SectionTitle.tsx'

export function EducationSection() {
  return (
    <section id="estudios" className="mb-12">
      <SectionTitle label="Estudios" accent="#a78bfa" />
      <div
        className="border-l-2 pl-4 flex flex-col gap-4"
        style={{ borderColor: 'rgba(167,139,250,.35)' }}
      >
        {profile.education.map(item => (
          <div key={item.title}>
            <div className="font-extrabold text-[13px] text-white leading-snug">
              {item.title}
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5">
              {item.institution}
              {item.detail ? ` · ${item.detail}` : ''}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
