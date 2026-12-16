export interface ExperienceItem {
  role: string
  organization: string
  period: string
  bullets: string[]
}

export interface ExperienceGroup {
  title: string
  items: ExperienceItem[]
}

export interface EducationItem {
  title: string
  institution: string
  detail?: string
}

export interface SkillGroup {
  title: string
  description: string
}

export interface Achievement {
  icon: string
  title: string
  description: string
}

export interface ProfileData {
  name: string
  shortName: string
  tagline: string
  location: string
  phone: string
  email: string
  githubUrl: string
  availability: string
  summary: string
  experienceGroups: ExperienceGroup[]
  education: EducationItem[]
  skills: SkillGroup[]
  achievements: Achievement[]
}

export const profile: ProfileData = {
  name: 'Gustavo Adolfo Soto Valenzuela',
  shortName: 'Gustavo Soto',
  tagline: 'Desarrollador · Chile',
  location: 'Rancagua, Chile',
  phone: '+56 9 5116 9169',
  email: 'rbpgustavo@gmail.com',
  githubUrl: 'https://github.com/whustafree',
  availability:
    'Disponibilidad inmediata (adaptable a turnos u horarios según requerimiento institucional)',
  summary:
    'Profesional proactivo y con una marcada vocación de servicio que integra competencias sólidas en el área tecnológica con formación especializada en gestión y administración sanitaria. Actualmente cursando el segundo año de la carrera Técnico en Administración en Centros de Salud en Iplacex, complementado con una certificación oficial de Google en Soporte de TI.\n\n' +
    'Posee una trayectoria destacada en entornos de alta complejidad y exigencia dentro del sector público y de urgencias médicas (CESFAM, SAR y Hospital Regional), así como experiencia en soporte, mantenimiento y optimización de infraestructura informática. Cuenta con probada capacidad para resolver contingencias críticas bajo presión, gestionar flujos de usuarios y aplicar herramientas informáticas para la optimización y modernización de procesos institucionales.',
  education: [
    {
      title: 'Técnico en Administración en Centros de Salud',
      institution: 'Instituto Profesional Iplacex',
      detail: 'En curso (2° año)',
    },
    {
      title: 'Certificación Profesional en Soporte de TI: Technical Support Fundamentals',
      institution: 'Google',
      detail: 'Expedición: Mayo 2026 · ID: 7QT6FSC3UFOK',
    },
    {
      title: 'Enseñanza Media Completa',
      institution: 'Liceo Técnico Jorge Alessandri Rodríguez',
    },
    {
      title: 'Enseñanza Básica Completa',
      institution: 'Colegio Particular Santa María',
    },
  ],
  experienceGroups: [
    {
      title: 'Área de Salud y Servicio Público',
      items: [
        {
          role: 'Vigilante de Turno (Instalaciones de Salud)',
          organization: 'Corporación Municipal (CORMUN) — CESFAM y SAR 4, Rancagua',
          period: 'Actualidad',
          bullets: [
            'Control de accesos y resguardo integral de la seguridad de pacientes, personal de salud e infraestructura en dependencias de atención primaria y de urgencia.',
            'Administración y canalización de flujos de usuarios y salas de espera bajo esquema operativo de turnos rotativos (3x3).',
            'Manejo y contención de conflictos, asegurando la continuidad operativa y coordinación inmediata con la jefatura administrativa ante eventualidades.',
          ],
        },
        {
          role: 'Portero de Urgencia Adulto',
          organization: 'Hospital Regional de Rancagua',
          period: 'Diciembre 2009 — Octubre 2011',
          bullets: [
            'Control estricto del perímetro de acceso y recepción de pacientes y derivaciones en el servicio de urgencias críticas.',
            'Orientación, acompañamiento y soporte inicial a usuarios y familiares directos en contextos de crisis y alta exigencia asistencial.',
            'Coordinación permanente con el equipo multidisciplinario clínico para mantener despejadas las vías de evacuación y áreas de tránsito expedito.',
          ],
        },
        {
          role: 'Supervisor en Terreno (Pre-Censo)',
          organization: 'Instituto Nacional de Estadísticas (INE)',
          period: 'Marzo 2016 — Julio 2016',
          bullets: [
            'Liderazgo, monitoreo y coordinación de equipos de encuestadores desplegados en territorio.',
            'Control de calidad metodológico y verificación rigurosa de datos demográficos recolectados en campo.',
          ],
        },
      ],
    },
    {
      title: 'Área de Tecnología y Operaciones',
      items: [
        {
          role: 'Consultor Tecnológico',
          organization: 'Canaima Inversiones Limitada',
          period: 'Enero 2017 — Junio 2017',
          bullets: [
            'Diagnóstico, resolución de incidencias y soporte técnico integral de hardware y software para infraestructura tecnológica corporativa.',
          ],
        },
        {
          role: 'Vendedor / Asesor de Soporte Técnico',
          organization: 'PC Factory, Sucursal Rancagua',
          period: 'Junio 2014 — Julio 2015',
          bullets: [
            'Venta técnica especializada y dimensionamiento de equipamiento, servidores y ensamblado de estaciones de trabajo de alto rendimiento.',
            'Recepción técnica y evaluación inicial de fallas físicas y lógicas en equipos de computación.',
          ],
        },
        {
          role: 'Jefe de Operaciones',
          organization: 'Rbp Claro Chile',
          period: 'Septiembre 2013 — Enero 2014',
          bullets: [
            'Planificación de logística operativa, asignación de cuadrillas en terreno y control de metas de productividad.',
          ],
        },
      ],
    },
    {
      title: 'Otras Experiencias Laborales',
      items: [
        {
          role: 'Vendedor en Terreno',
          organization: 'Claro Chile',
          period: 'Julio 2022 — Septiembre 2022',
          bullets: [],
        },
        {
          role: 'Asistente de Laboratorio Fotográfico',
          organization: 'Fotoplus Rancagua',
          period: 'Diciembre 2017 — Diciembre 2020',
          bullets: [],
        },
        {
          role: 'Asistente de Bodega',
          organization: 'Coca-Cola Rancagua',
          period: 'Diciembre 2015 — Marzo 2016',
          bullets: [],
        },
        {
          role: 'Servicio de Atención al Cliente',
          organization: 'Tienda ABCDin Rancagua',
          period: 'Julio 2013 — Agosto 2013',
          bullets: [],
        },
        {
          role: 'Jefe de Operaciones / Operario de Turno',
          organization: 'Distribuidora Linares S.A.',
          period: 'Enero 2012 — Marzo 2013',
          bullets: [],
        },
        {
          role: 'Administrativo',
          organization: 'Empresa Rari Cola',
          period: 'Abril 2009 — Junio 2009',
          bullets: [],
        },
      ],
    },
  ],
  skills: [
    {
      title: 'Soporte Técnico y Hardware',
      description:
        'Diagnóstico avanzado de fallas, mantenimiento preventivo y correctivo, ensamble, parametrización y optimización de estaciones de trabajo computacionales.',
    },
    {
      title: 'Sistemas Operativos',
      description:
        'Administración y configuración de entornos Windows y distribuciones Linux (CachyOS, Pop!_OS, Linux Mint). Experiencia en compilación y despliegue de Custom ROMs basadas en Android/AOSP.',
    },
    {
      title: 'Desarrollo y Gestión de Software',
      description:
        'Creación e integración de soluciones web y bases de datos empleando React, Node.js, Next.js y Supabase orientadas al control de gestión de flujos de trabajo.',
    },
  ],
  achievements: [
    {
      icon: '🎓',
      title: 'Certificación oficial de Google en Soporte de TI',
      description: 'Technical Support Fundamentals, expedición mayo 2026.',
    },
    {
      icon: '🏥',
      title: 'Trayectoria en entornos críticos de salud pública',
      description: 'CESFAM, SAR y Hospital Regional de Rancagua.',
    },
    {
      icon: '👥',
      title: 'Liderazgo y supervisión de equipos',
      description: 'Coordinación de encuestadores en el INE y cuadrillas en Claro Chile.',
    },
    {
      icon: '🎯',
      title: 'Formación dual: tecnología + administración sanitaria',
      description: 'Soporte TI y administración en centros de salud en curso.',
    },
  ],
}
