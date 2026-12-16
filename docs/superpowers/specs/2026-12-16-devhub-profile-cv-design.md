# DevHub personal + CV — diseño

Fecha: 2026-12-16

## Intención y por qué

Convertir `devhub` de un link-in-bio de repositorios en una **web personal completa** de Gustavo Soto: portada, proyectos automáticos desde GitHub, estudios, experiencia, conocimientos técnicos, logros, contacto y un CV imprimible/descargable como PDF. El objetivo es que sirva tanto de portafolio como de currículum vivo, y que el contenido se pueda editar sin tocar el diseño.

El usuario rechazó el aspecto anterior y eligió un **híbrido oscuro + póster**: base oscura, tipografía grande y pesada, degradados vivos, tarjetas, badges y números destacados.

## Objetivos

- Rediseñar todo el sitio con el estilo híbrido oscuro + póster (paleta, tipografía, secciones).
- Añadir secciones: Inicio/Perfil, Proyectos (auto), Estudios y certificaciones, Experiencia, Conocimientos técnicos, Logros y Contacto.
- Ofrecer una vista **CV imprimible** ("Ver CV") lista para imprimir o guardar como PDF con el navegador.
- Mantener 100% automática la lista de repos y descargas (crear/borrar repos se refleja solo).
- Poner todo el contenido editable en un único archivo (`src/data/profile.ts`).
- Mantener el stack y el despliegue: React 19 + Vite 8 + Tailwind 4 + PWA + Vercel (build estático).

## No objetivos

- Backend, autenticación, CMS, panel de administración o edición desde el navegador.
- React Router o páginas separadas (se eligió una sola página con secciones).
- Librería de generación de PDF (se usa el diálogo de impresión del navegador).
- Publicar datos sensibles del CV.
- Cambiar la lógica de datos de GitHub ya implementada y testeada.

## Anti-objetivos (qué sería un fallo aunque funcione)

- Publicar cédula, fecha de nacimiento, estado civil o dirección exacta.
- Que el CV impreso muestre la web entera o quede cortado/feo en A4.
- Duplicar los textos del CV fuera de `profile.ts` (web y CV deben leer la misma fuente).
- Volver a escribir a mano la lista de repos o URLs de descarga.

## Restricciones

- Equipo local limitado: build en Vercel; tests con `node:test` (Node 24 type stripping), sin instalar dependencias nuevas.
- Cambios subidos a `master` por git desde `/tmp/opencode/devhub`; Vercel reconstruye.
- API pública de GitHub (60 req/h por IP) ya mitigada con cache 30 min y revalidación en segundo plano.
- Español de Chile en todos los textos. El nombre público será "Gustavo Soto" y se enlaza `github.com/whustafree`.

## Datos del CV (decisión del usuario)

- **Se publican:** nombre ("Gustavo Adolfo Soto Valenzuela" completo en CV; "Gustavo Soto" en portada), ubicación "Rancagua, Chile", teléfono `+56 9 5116 9169`, email `rbpgustavo@gmail.com`, GitHub `https://github.com/whustafree`, disponibilidad inmediata, perfil profesional, estudios/certificaciones, conocimientos técnicos, experiencia laboral (3 grupos: salud/público, tecnología, otras) y logros.
- **NO se publican:** cédula de identidad, fecha de nacimiento, estado civil, dirección exacta.

## Enfoques considerados

1. **Una página con secciones + vista CV imprimible (elegido).** Scroll con anclas y overlay de CV con CSS de impresión. Reutiliza lo existente, sin dependencias nuevas.
2. **Varias páginas con router** (`/`, `/proyectos`, `/cv`, `/logros`). Más sitio web clásico, pero suma dependencia y código; descartado.
3. **Portfolio y CV en páginas/despliegues separados.** Más trabajo y dos cosas que mantener; descartado.

## Diseño (detalles ya decididos)

### Estilo visual ("híbrido oscuro + póster")

- Fondo `#09090f`; superficies `rgba(255,255,255,0.05)` con borde `rgba(255,255,255,0.08)` y radio 12–14 px.
- Acentos: violeta `#a78bfa`, rosa `#f472b6`, naranja `#fb923c`, cian `#22d3ee`. Degradado de marca `linear-gradient(100deg,#a78bfa,#f472b6 55%,#fb923c)` para textos destacados y CTA.
- Tipografía `system-ui`, pesos 800/900, títulos de héroe con `clamp()` (~42–64 px), `letter-spacing` negativo; etiquetas de sección en mayúsculas, tracking amplio y color de acento.
- Tarjetas de estadísticas con número grande en color de acento y etiqueta pequeña en mayúsculas.
- Se conservan el fondo animado, las partículas y las animaciones de entrada, adaptados a la nueva paleta (sin el exceso anterior).

### Estructura de la página (`src/App.tsx`)

Barra superior con marca `GUSTAVO.SOTO`, enlaces ancla (Inicio, Proyectos, Estudios, Experiencia, Logros, Contacto) y botón "CV". En móvil los enlaces se compactan/wrapean. Orden de secciones:

1. **Hero / Inicio** — badge "Desarrollador · Chile", título gigante con el nombre y degradado, resumen, CTA "Ver CV" y "Ver proyectos".
2. **Estadísticas** — 4 tarjetas: Proyectos (auto), Descargas (auto), Estudios, Logros.
3. **Proyectos** — `FilterBar` + `RepoCard` existentes (datos en vivo + descargas), restilizados al nuevo tema.
4. **Estudios y certificaciones** — timeline con título, institución, detalle/estado.
5. **Experiencia** — grupos con subtítulo y timeline de puestos (rol, institución, período, viñetas).
6. **Conocimientos técnicos** — grid de tarjetas con título + descripción.
7. **Logros** — grid de tarjetas con icono, título y descripción.
8. **Contacto** — datos de contacto, disponibilidad y enlace a GitHub.
9. Footer.

### Fuente de datos editable — `src/data/profile.ts` (nuevo)

Un solo archivo exporta tipos y `profile`:

- `Profile`: `name`, `shortName`, `tagline`, `location`, `phone`, `email`, `githubUrl`, `availability`, `summary` (texto del perfil profesional), `experienceGroups: ExperienceGroup[]`, `education: EducationItem[]`, `skills: SkillGroup[]`, `achievements: Achievement[]`.
- `ExperienceGroup`: `{ title: string; items: ExperienceItem[] }`; `ExperienceItem`: `{ role, organization, period, bullets: string[] }`.
- `EducationItem`: `{ title, institution, detail? }`.
- `SkillGroup`: `{ title, description }`.
- `Achievement`: `{ icon: string; title: string; description: string }`.

La web y el CV imprimible leen **solo** de `profile` (más las estadísticas derivadas de los repos). Los textos del CV se copian fielmente del currículum entregado, excluyendo los datos sensibles.

### Estadísticas derivadas — `src/data/stats.ts` (nuevo)

`deriveStats(repos: RepoWithDownloads[]): { repoCount: number; downloadCount: number; reposWithDownloads: number }` (funciones puras, testeadas). Las tarjetas de Proyectos y Descargas usan estos valores en vivo; Estudios y Logros usan `profile.education.length` y `profile.achievements.length`.

### Vista CV imprimible — `src/components/CvView.tsx` (nuevo)

- Se abre con el botón "CV" / "Ver CV" (estado `showCv` en `App.tsx`; sin router).
- Overlay a pantalla completa con documento tipo A4 sobre fondo oscuro en pantalla.
- Contiene: encabezado con nombre completo y datos de contacto permitidos; Perfil Profesional; Estudios y Certificaciones; Conocimientos Técnicos; Experiencia Laboral; Logros.
- Botones "Imprimir / Guardar PDF" (`window.print()`) y "Volver" (cerrar). Los controles llevan clase `no-print`.
- CSS de impresión en `src/index.css`: `@media print` oculta el resto de la página y muestra solo `#cv-print` en blanco y negro sobre A4, con `@page { margin: ... }`, sin animaciones ni fondo oscuro, y `break-inside: avoid` en ítems de experiencia/educación.

### Componentes nuevos

`src/components/Hero.tsx`, `StatsGrid.tsx`, `SectionTitle.tsx`, `ExperienceSection.tsx`, `EducationSection.tsx`, `SkillsSection.tsx`, `AchievementsSection.tsx`, `ContactFooter.tsx`, `CvView.tsx`. Se elimina `Header.tsx` (lo reemplaza `Hero.tsx`). `RepoCard.tsx` y `FilterBar.tsx` se restilizan sin cambiar su interfaz.

### Tests

- `deriveStats` en `src/data/stats.test.ts` (repo sin descargas, conteo total de assets, lista vacía).
- `profile` en `src/data/profile.test.ts`: campos requeridos no vacíos, arrays con contenido, y que no existan claves sensibles prohibidas (`cedula`, `birthDate`, `maritalStatus`, `address`).
- Se mantienen los 15 tests existentes de mapeo/loader.
- Verificación manual en navegador (Playwright local): secciones visibles, proyectos y descargas cargan, "Ver CV" abre y el CSS de impresión oculta la web.

## Apéndice: contenido del CV (para copiar a `profile.ts`)

Datos públicos permitidos:

- Nombre completo: Gustavo Adolfo Soto Valenzuela · Nombre corto: Gustavo Soto
- Ubicación: Rancagua, Chile
- Teléfono: +56 9 5116 9169
- Email: rbpgustavo@gmail.com
- GitHub: https://github.com/whustafree
- Disponibilidad: Inmediata (adaptable a turnos u horarios según requerimiento institucional)
- Tagline: Desarrollador · Chile

**Perfil profesional** (texto exacto):

> Profesional proactivo y con una marcada vocación de servicio que integra competencias sólidas en el área tecnológica con formación especializada en gestión y administración sanitaria. Actualmente cursando el segundo año de la carrera Técnico en Administración en Centros de Salud en Iplacex, complementado con una certificación oficial de Google en Soporte de TI.
>
> Posee una trayectoria destacada en entornos de alta complejidad y exigencia dentro del sector público y de urgencias médicas (CESFAM, SAR y Hospital Regional), así como experiencia en soporte, mantenimiento y optimización de infraestructura informática. Cuenta con probada capacidad para resolver contingencias críticas bajo presión, gestionar flujos de usuarios y aplicar herramientas informáticas para la optimización y modernización de procesos institucionales.

**Estudios y certificaciones:**

1. Técnico en Administración en Centros de Salud — Instituto Profesional Iplacex — En curso (2° año)
2. Certificación Profesional en Soporte de TI: Technical Support Fundamentals — Google — Expedición: Mayo 2026 — ID: 7QT6FSC3UFOK
3. Enseñanza Media Completa — Liceo Técnico Jorge Alessandri Rodríguez
4. Enseñanza Básica Completa — Colegio Particular Santa María

**Conocimientos técnicos:**

- Soporte Técnico y Hardware: Diagnóstico avanzado de fallas, mantenimiento preventivo y correctivo, ensamble, parametrización y optimización de estaciones de trabajo computacionales.
- Sistemas Operativos: Administración y configuración de entornos Windows y distribuciones Linux (CachyOS, Pop!_OS, Linux Mint). Experiencia en compilación y despliegue de Custom ROMs basadas en Android/AOSP.
- Desarrollo y Gestión de Software: Creación e integración de soluciones web y bases de datos empleando React, Node.js, Next.js y Supabase orientadas al control de gestión de flujos de trabajo.

**Experiencia laboral — grupo "Área de Salud y Servicio Público":**

- Vigilante de Turno (Instalaciones de Salud) — Corporación Municipal (CORMUN) — CESFAM y SAR 4, Rancagua — Actualidad.
  - Control de accesos y resguardo integral de la seguridad de pacientes, personal de salud e infraestructura en dependencias de atención primaria y de urgencia.
  - Administración y canalización de flujos de usuarios y salas de espera bajo esquema operativo de turnos rotativos (3x3).
  - Manejo y contención de conflictos, asegurando la continuidad operativa y coordinación inmediata con la jefatura administrativa ante eventualidades.
- Portero de Urgencia Adulto — Hospital Regional de Rancagua — Diciembre 2009 — Octubre 2011.
  - Control estricto del perímetro de acceso y recepción de pacientes y derivaciones en el servicio de urgencias críticas.
  - Orientación, acompañamiento y soporte inicial a usuarios y familiares directos en contextos de crisis y alta exigencia asistencial.
  - Coordinación permanente con el equipo multidisciplinario clínico para mantener despejadas las vías de evacuación y áreas de tránsito expedito.
- Supervisor en Terreno (Pre-Censo) — Instituto Nacional de Estadísticas (INE) — Marzo 2016 — Julio 2016.
  - Liderazgo, monitoreo y coordinación de equipos de encuestadores desplegados en territorio.
  - Control de calidad metodológico y verificación rigurosa de datos demográficos recolectados en campo.

**Experiencia laboral — grupo "Área de Tecnología y Operaciones":**

- Consultor Tecnológico — Canaima Inversiones Limitada — Enero 2017 — Junio 2017.
  - Diagnóstico, resolución de incidencias y soporte técnico integral de hardware y software para infraestructura tecnológica corporativa.
- Vendedor / Asesor de Soporte Técnico — PC Factory, Sucursal Rancagua — Junio 2014 — Julio 2015.
  - Venta técnica especializada y dimensionamiento de equipamiento, servidores y ensamblado de estaciones de trabajo de alto rendimiento.
  - Recepción técnica y evaluación inicial de fallas físicas y lógicas en equipos de computación.
- Jefe de Operaciones — Rbp Claro Chile — Septiembre 2013 — Enero 2014.
  - Planificación de logística operativa, asignación de cuadrillas en terreno y control de metas de productividad.

**Experiencia laboral — grupo "Otras Experiencias Laborales"** (sin viñetas):

- Vendedor en Terreno — Claro Chile — Julio 2022 — Septiembre 2022
- Asistente de Laboratorio Fotográfico — Fotoplus Rancagua — Diciembre 2017 — Diciembre 2020
- Asistente de Bodega — Coca-Cola Rancagua — Diciembre 2015 — Marzo 2016
- Servicio de Atención al Cliente — Tienda ABCDin Rancagua — Julio 2013 — Agosto 2013
- Jefe de Operaciones / Operario de Turno — Distribuidora Linares S.A. — Enero 2012 — Marzo 2013
- Administrativo — Empresa Rari Cola — Abril 2009 — Junio 2009

**Logros iniciales editables** (propuesta, el usuario puede cambiarlos):

- 🎓 Certificación oficial de Google en Soporte de TI
- 🏥 Trayectoria en entornos críticos de salud pública (CESFAM, SAR, Hospital Regional)
- 👥 Liderazgo y supervisión de equipos (INE y Claro Chile)
- 🎯 Formación dual: tecnología + administración sanitaria

**Datos explícitamente excluidos de la web:** cédula de identidad, fecha de nacimiento, estado civil, dirección exacta.

## Lo que queda para el implementador

- Ajustar espaciados y tamaños exactos para que se vea bien en móvil y escritorio.
- Redactar los títulos/íconos de logros y los textos de contacto a partir del CV entregado.
- Elegir cómo se ven los botones de descarga dentro de `RepoCard` con la nueva paleta.

## Verificación

- `node --test src/data/*.test.ts` en verde (tests nuevos + existentes).
- `npm run build` sin errores de TypeScript/Vite y status de Vercel en success tras el push.
- Playwright local contra la build: todas las secciones presentes, 20 repos y 17 descargas, "Ver CV" abre el overlay y la impresión simulada solo incluye el CV.
