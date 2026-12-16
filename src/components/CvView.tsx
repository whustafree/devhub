import { profile } from '../data/profile.ts'

export function CvView({ onClose }: { onClose: () => void }) {
  return (
    <div id="cv-print" className="min-h-dvh w-full bg-[#09090f] py-8 px-4">
      <div className="no-print flex items-center justify-between gap-3 max-w-[210mm] mx-auto mb-4">
        <button
          type="button"
          onClick={onClose}
          className="text-[11px] font-bold text-zinc-300 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 cursor-pointer hover:text-white transition-colors"
        >
          ← Volver
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="text-[11px] font-black rounded-full px-4 py-1.5 border-0 cursor-pointer"
          style={{
            background: 'linear-gradient(100deg,#a78bfa,#f472b6 55%,#fb923c)',
            color: '#09090f',
          }}
        >
          Imprimir / Guardar PDF
        </button>
      </div>

      <article
        className="cv-sheet max-w-[210mm] mx-auto bg-white text-gray-900 rounded-xl px-8 py-10 shadow-2xl"
        style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif' }}
      >
        <header className="border-b border-gray-300 pb-5 mb-6">
          <h1 className="text-2xl font-black tracking-tight">{profile.name}</h1>
          <p className="text-xs text-gray-600 mt-1">{profile.tagline}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-700 mt-3">
            <span>{profile.location}</span>
            <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
              {profile.githubUrl.replace(/^https?:\/\//, '')}
            </a>
          </div>
        </header>

        <section className="mb-6">
          <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-500 mb-2">
            Perfil Profesional
          </h2>
          {profile.summary.split('\n\n').map(paragraph => (
            <p key={paragraph} className="text-[11.5px] leading-relaxed text-gray-800 mb-2">
              {paragraph}
            </p>
          ))}
        </section>

        <section className="mb-6">
          <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-500 mb-2">
            Estudios y Certificaciones
          </h2>
          <div className="flex flex-col gap-2">
            {profile.education.map(item => (
              <div key={item.title} className="cv-item">
                <div className="text-[12px] font-bold">{item.title}</div>
                <div className="text-[10.5px] text-gray-600">
                  {item.institution}
                  {item.detail ? ` · ${item.detail}` : ''}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-500 mb-2">
            Conocimientos Técnicos
          </h2>
          <div className="flex flex-col gap-2">
            {profile.skills.map(skill => (
              <div key={skill.title} className="cv-item text-[11.5px] leading-relaxed">
                <span className="font-bold">{skill.title}: </span>
                <span className="text-gray-800">{skill.description}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-500 mb-2">
            Experiencia Laboral
          </h2>
          <div className="flex flex-col gap-4">
            {profile.experienceGroups.map(group => (
              <div key={group.title}>
                <h3 className="text-[11px] font-black uppercase tracking-wide text-gray-700 mb-2">
                  {group.title}
                </h3>
                <div className="flex flex-col gap-3">
                  {group.items.map(item => (
                    <div key={`${item.role}-${item.organization}`} className="cv-item">
                      <div className="flex flex-wrap justify-between gap-x-3">
                        <span className="text-[12px] font-bold">{item.role}</span>
                        <span className="text-[10.5px] text-gray-600">{item.period}</span>
                      </div>
                      <div className="text-[10.5px] text-gray-600">{item.organization}</div>
                      {item.bullets.length > 0 && (
                        <ul className="list-disc pl-4 mt-1 text-[11px] leading-relaxed text-gray-800 space-y-0.5">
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

        <section className="mb-4">
          <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-500 mb-2">
            Logros
          </h2>
          <div className="flex flex-col gap-2">
            {profile.achievements.map(achievement => (
              <div key={achievement.title} className="cv-item text-[11.5px]">
                <span className="font-bold">
                  {achievement.icon} {achievement.title}
                </span>
                <span className="text-gray-700"> — {achievement.description}</span>
              </div>
            ))}
          </div>
        </section>

        <p className="text-[10.5px] text-gray-600 border-t border-gray-200 pt-4">
          Disponibilidad: {profile.availability}
        </p>
      </article>
    </div>
  )
}
