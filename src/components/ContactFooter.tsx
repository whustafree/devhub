import { profile } from '../data/profile.ts'
import { SectionTitle } from './SectionTitle.tsx'

export function ContactFooter({ onShowCv }: { onShowCv: () => void }) {
  const githubLabel = profile.githubUrl.replace(/^https?:\/\//, '')

  return (
    <section id="contacto" className="mb-10">
      <SectionTitle label="Contacto" accent="#22d3ee" />
      <div
        className="rounded-2xl p-5"
        style={{
          background: 'rgba(255,255,255,.05)',
          border: '1px solid rgba(255,255,255,.08)',
        }}
      >
        <div className="flex flex-col gap-2 text-[12px] text-zinc-300">
          <span>📍 {profile.location}</span>
          <a
            href={`tel:${profile.phone.replace(/\s/g, '')}`}
            className="text-zinc-300 hover:text-white transition-colors no-underline"
          >
            📞 {profile.phone}
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="text-zinc-300 hover:text-white transition-colors no-underline"
          >
            ✉️ {profile.email}
          </a>
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-300 hover:text-white transition-colors no-underline"
          >
            💻 {githubLabel}
          </a>
        </div>
        <div className="mt-4 text-[10px] text-emerald-400/80">
          ● {profile.availability}
        </div>
        <button
          type="button"
          onClick={onShowCv}
          className="mt-4 font-black text-[11px] px-4 py-2 rounded-full border-0 cursor-pointer"
          style={{
            background: 'linear-gradient(100deg,#a78bfa,#f472b6 55%,#fb923c)',
            color: '#09090f',
          }}
        >
          Ver / Descargar CV
        </button>
      </div>

      <footer className="text-center mt-10 pb-2">
        <p className="text-[11px] text-zinc-600 font-medium tracking-wider uppercase flex items-center justify-center gap-1.5">
          Hecho con{' '}
          <span style={{ color: '#f43f5e' }}>❤️</span> · 2026
        </p>
      </footer>
    </section>
  )
}
