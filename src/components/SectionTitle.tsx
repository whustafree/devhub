export function SectionTitle({ label, accent }: { label: string; accent: string }) {
  return (
    <h2
      className="text-[10px] font-bold uppercase tracking-[0.25em] mb-3"
      style={{ color: accent }}
    >
      {label}
    </h2>
  )
}
