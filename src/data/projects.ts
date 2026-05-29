export interface Project {
  id: string
  name: string
  description: string
  url: string
  icon: string
  gradientFrom: string
  gradientTo: string
  category: string
}

export const projects: Project[] = [
  {
    id: 'diabetes',
    name: 'Diabetes Control',
    description: 'Monitoreo de glucosa y plan de comidas',
    url: 'https://diabetes-app-woad.vercel.app/',
    icon: '🩸',
    gradientFrom: '#0ea5e9',
    gradientTo: '#22d3ee',
    category: 'Apps',
  },
  {
    id: 'gastos',
    name: 'GastosApp',
    description: 'Finanzas personales con OCR',
    url: 'https://gastos-app-five-iota.vercel.app/',
    icon: '💰',
    gradientFrom: '#10b981',
    gradientTo: '#2dd4bf',
    category: 'Apps',
  },
  {
    id: 'freegamehub',
    name: 'FreeGameHub',
    description: 'Descubre juegos gratuitos',
    url: 'https://freegamehub.vercel.app/',
    icon: '🎮',
    gradientFrom: '#f97316',
    gradientTo: '#fbbf24',
    category: 'Apps',
  },
  {
    id: 'anifree',
    name: 'Anifree',
    description: 'Portal de anime online',
    url: 'https://whustafanime.vercel.app/',
    icon: '📺',
    gradientFrom: '#ef4444',
    gradientTo: '#f43f5e',
    category: 'Apps',
  },
  {
    id: 'turnos',
    name: 'Turnos',
    description: 'Gestor de turnos laborales',
    url: 'https://turnos-chile.vercel.app/',
    icon: '📋',
    gradientFrom: '#06b6d4',
    gradientTo: '#3b82f6',
    category: 'Apps',
  },
  {
    id: 'portfolio',
    name: 'Portfolio',
    description: 'Mi portfolio personal',
    url: 'https://gustavo-soto-portfolio.vercel.app/',
    icon: '👨‍💻',
    gradientFrom: '#8b5cf6',
    gradientTo: '#a78bfa',
    category: 'Personal',
  },
  {
    id: 'whustaf',
    name: 'Whustaf',
    description: 'Sitio personal link-in-bio',
    url: 'https://whustaf.vercel.app/',
    icon: '🌐',
    gradientFrom: '#0ea5e9',
    gradientTo: '#6366f1',
    category: 'Personal',
  },
  {
    id: 'marijo',
    name: 'MarijoTattoo',
    description: 'Landing page estudio de tatuajes',
    url: 'https://marijotatoo.vercel.app/',
    icon: '🎨',
    gradientFrom: '#f43f5e',
    gradientTo: '#f472b6',
    category: 'Landing',
  },
  {
    id: 'hex6',
    name: 'Hex6',
    description: 'Landing page corporativa',
    url: 'https://hex6.vercel.app/',
    icon: '🔷',
    gradientFrom: '#8b5cf6',
    gradientTo: '#d946ef',
    category: 'Landing',
  },
]
