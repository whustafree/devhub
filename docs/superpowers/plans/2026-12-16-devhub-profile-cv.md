# DevHub personal + CV Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convertir `devhub` en una web personal completa (portada, proyectos automáticos, estudios, experiencia, conocimientos, logros, contacto) con un CV imprimible y todo el contenido editable en `src/data/profile.ts`.

**Architecture:** `profile.ts` es la única fuente de textos; `stats.ts` deriva contadores de los repos en vivo; componentes presentacionales por sección; `App.tsx` alterna entre la página y `CvView` (vista CV imprimible) con estado local; CSS de impresión en `index.css`. Se mantiene intacta la capa GitHub existente.

**Tech Stack:** React 19, Vite 8, Tailwind 4, vite-plugin-pwa, Node 24 `node:test`, Vercel build estático.

**Spec:** `docs/superpowers/specs/2026-12-16-devhub-profile-cv-design.md`

## Global Constraints

- Stack sin cambios; sin dependencias nuevas (nada de router ni librería de PDF).
- Todo el contenido en español de Chile y en `src/data/profile.ts`; la web y el CV leen la misma fuente.
- Nunca publicar cédula, fecha de nacimiento, estado civil ni dirección exacta. Ubicación pública: "Rancagua, Chile". GitHub: `https://github.com/whustafree`.
- Nombre en portada: "Gustavo Soto"; nombre completo en CV: "Gustavo Adolfo Soto Valenzuela".
- Paleta: fondo `#09090f`, superficies `rgba(255,255,255,0.05)` borde `rgba(255,255,255,0.08)`, acentos `#a78bfa`, `#f472b6`, `#fb923c`, `#22d3ee`; degradado `linear-gradient(100deg,#a78bfa,#f472b6 55%,#fb923c)`.
- No tocar `github-types.ts`, `github-map.ts`, `github-loader.ts`, `github.ts` ni sus tests (salvo `RepoCard`/`FilterBar` visualmente, sin cambiar interfaces).
- Rama `master`; checkout local `/tmp/opencode/devhub` (ya tiene `node_modules`: `npm run build` funciona en local). Vercel reconstruye al hacer push.

## Review Focus

- **Datos sensibles:** no deben aparecer en `profile` ni en la página/CV. Pin: test de `profile.test.ts` que busca cédula/dirección/fecha en el JSON de `profile` (Task 1).
- **Repos y descargas siguen automáticos:** contadores y lista reflejan datos en vivo. Pin: test de `deriveStats` (Task 1) + Playwright de 20 repos/17 descargas (Task 4).
- **CV imprimible limpio:** `@media print` oculta controles y fondo oscuro y evita cortes. Pin: test de `index.css` (Task 3) + verificación en navegador (Task 4).
- **Edición en un solo archivo:** secciones leen de `profile`. Pin: test de forma de `profile` con arrays no vacíos (Task 1) y revisión de imports en Task 4.
- **Navegación por anclas:** cada sección tiene su `id` y los enlaces del nav apuntan a ellos. Pin: Playwright que verifica ids y enlaces (Task 4).

---

### Task 1: Datos del CV y estadísticas

**Files:**
- Create: `src/data/profile.ts`
- Create: `src/data/stats.ts`
- Create: `src/data/stats.test.ts`
- Create: `src/data/profile.test.ts`

**Interfaces:**
- Produces: `ExperienceItem { role: string; organization: string; period: string; bullets: string[] }`, `ExperienceGroup { title: string; items: ExperienceItem[] }`, `EducationItem { title: string; institution: string; detail?: string }`, `SkillGroup { title: string; description: string }`, `Achievement { icon: string; title: string; description: string }`, `ProfileData { name; shortName; tagline; location; phone; email; githubUrl; availability; summary; experienceGroups: ExperienceGroup[]; education: EducationItem[]; skills: SkillGroup[]; achievements: Achievement[] }`, `profile: ProfileData`; `RepoStats { repoCount: number; downloadCount: number; reposWithDownloads: number }`, `deriveStats(repos: RepoWithDownloads[]): RepoStats`.

- [ ] **Step 1: Escribir los tests fallantes**

```ts
// src/data/stats.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deriveStats } from './stats.ts'

const base = { id: 0, name: 'r', description: '', html_url: 'u', homepage: null, language: null, stargazers_count: 0, forks_count: 0, updated_at: '2026-12-16T00:00:00Z', topics: [], fork: false, archived: false }
const dl = (n: number) => Array.from({ length: n }, (_, i) => ({ name: `a${i}.apk`, size: 1, browser_download_url: 'u', kind: 'apk' as const }))

test('deriveStats con lista vacía', () => {
  assert.deepEqual(deriveStats([]), { repoCount: 0, downloadCount: 0, reposWithDownloads: 0 })
})

test('deriveStats suma descargas y cuenta repos con descargas', () => {
  const repos = [
    { ...base, id: 1, name: 'a', downloads: dl(2) },
    { ...base, id: 2, name: 'b', downloads: [] },
    { ...base, id: 3, name: 'c', downloads: dl(1) },
  ]
  assert.deepEqual(deriveStats(repos), { repoCount: 3, downloadCount: 3, reposWithDownloads: 2 })
})
```

```ts
// src/data/profile.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { profile } from './profile.ts'

test('profile tiene los datos públicos principales', () => {
  assert.equal(profile.name, 'Gustavo Adolfo Soto Valenzuela')
  assert.equal(profile.shortName, 'Gustavo Soto')
  assert.equal(profile.location, 'Rancagua, Chile')
  assert.equal(profile.phone, '+56 9 5116 9169')
  assert.equal(profile.email, 'rbpgustavo@gmail.com')
  assert.equal(profile.githubUrl, 'https://github.com/whustafree')
  assert.ok(profile.summary.length > 100)
  assert.ok(profile.availability.length > 0)
})

test('profile contiene todas las secciones con contenido', () => {
  assert.equal(profile.education.length, 4)
  assert.equal(profile.experienceGroups.length, 3)
  assert.equal(profile.skills.length, 3)
  assert.ok(profile.achievements.length >= 4)
  for (const g of profile.experienceGroups) {
    assert.ok(g.title.length > 0)
    for (const item of g.items) {
      assert.ok(item.role.length > 0)
      assert.ok(item.organization.length > 0)
      assert.ok(item.period.length > 0)
      assert.ok(Array.isArray(item.bullets))
    }
  }
  for (const e of profile.education) {
    assert.ok(e.title.length > 0)
    assert.ok(e.institution.length > 0)
  }
})

test('profile no contiene datos sensibles', () => {
  const raw = JSON.stringify(profile)
  assert.ok(!raw.includes('16.885.244-4'))
  assert.ok(!raw.includes('Álamos de la Cruz'))
  assert.ok(!raw.includes('06 de Noviembre'))
  assert.ok(!/cedula|birthDate|maritalStatus|address/i.test(raw))
})

test('profile enlaza los estudios y certificaciones reales', () => {
  const edu = profile.education.map(e => `${e.title} ${e.institution} ${e.detail ?? ''}`).join(' | ')
  assert.ok(edu.includes('Iplacex'))
  assert.ok(edu.includes('7QT6FSC3UFOK'))
  assert.ok(edu.includes('Jorge Alessandri Rodríguez'))
  assert.ok(edu.includes('Santa María'))
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `cd /tmp/opencode/devhub && node --test src/data/stats.test.ts src/data/profile.test.ts`
Expected: FAIL (módulos `./stats.ts` y `./profile.ts` no existen).

- [ ] **Step 3: Implementar `stats.ts` y `profile.ts`**

`stats.ts`: `deriveStats` recorre los repos sumando `repo.downloads.length`, cuenta los que tienen `downloads.length > 0` y devuelve `repoCount = repos.length`.

`profile.ts`: tipos exactos de Interfaces y `profile` con TODO el contenido del apéndice del spec (perfil profesional exacto, 4 estudios, 3 grupos de experiencia con sus viñetas, 3 grupos de conocimientos, 4 logros iniciales). Sin cédula, nacimiento, estado civil ni dirección.

- [ ] **Step 4: Ejecutar y confirmar que pasa**

Run: `cd /tmp/opencode/devhub && node --test src/data/*.test.ts`
Expected: PASS (tests nuevos + los 15 existentes).

- [ ] **Step 5: Commit**

```bash
git -C /tmp/opencode/devhub add src/data/profile.ts src/data/stats.ts src/data/stats.test.ts src/data/profile.test.ts
git -C /tmp/opencode/devhub commit -m "feat: add editable profile data and derived stats"
git -C /tmp/opencode/devhub push origin master
```

### Task 2: Componentes de secciones y navegación visual

**Files:**
- Create: `src/components/SectionTitle.tsx`
- Create: `src/components/Hero.tsx`
- Create: `src/components/StatsGrid.tsx`
- Create: `src/components/ExperienceSection.tsx`
- Create: `src/components/EducationSection.tsx`
- Create: `src/components/SkillsSection.tsx`
- Create: `src/components/AchievementsSection.tsx`
- Create: `src/components/Nav.tsx`
- Create: `src/components/ContactFooter.tsx`

**Interfaces:**
- Consumes: `profile` de `src/data/profile.ts`, `RepoStats` de `src/data/stats.ts`, `useCountUp` de `src/hooks/useCountUp.ts`.
- Produces: `SectionTitle({ label, accent }: { label: string; accent: string })`; `Hero({ onShowCv }: { onShowCv: () => void })`; `StatsGrid({ stats, educationCount, achievementsCount }: { stats: RepoStats; educationCount: number; achievementsCount: number })`; `ExperienceSection()`, `EducationSection()`, `SkillsSection()`, `AchievementsSection()`, `ContactFooter()` sin props; `Nav({ onShowCv }: { onShowCv: () => void })`.

- [ ] **Step 1: Crear `SectionTitle.tsx` y `Nav.tsx`**

`SectionTitle`: etiqueta en mayúsculas, `tracking-[0.2em]`, tamaño 10–11 px, color `accent`, margen inferior 12 px.
`Nav`: barra superior con marca `GUSTAVO.SOTO` (`font-black`), enlaces ancla a `#inicio`, `#proyectos`, `#estudios`, `#experiencia`, `#conocimientos`, `#logros`, `#contacto` y botón "CV" que llama `onShowCv`. En móvil usa `flex-wrap` con texto compacto.

- [ ] **Step 2: Crear `Hero.tsx` y `StatsGrid.tsx`**

`Hero`: sección `id="inicio"` con badge "Desarrollador · Chile" (`profile.tagline`), título `clamp(42px, 12vw, 64px)` `font-black` con nombre `profile.shortName` en degradado de marca, resumen corto (primera oración de `profile.summary` o texto breve del perfil), botones "Ver CV" (`onShowCv`) y "Ver proyectos" (ancla `#proyectos`).
`StatsGrid`: grid 4 columnas en escritorio / 2 en móvil; tarjetas con número grande en acento y etiqueta; usa `deriveStats`-provided `stats`: Proyectos `stats.repoCount` (violeta), Descargas `stats.downloadCount` (rosa), Estudios `educationCount` (naranja), Logros `achievementsCount` (cian). Los números usan `useCountUp`.

- [ ] **Step 3: Crear `EducationSection.tsx`, `ExperienceSection.tsx`, `SkillsSection.tsx`, `AchievementsSection.tsx`, `ContactFooter.tsx`**

- `EducationSection`: `<section id="estudios">` con `SectionTitle label="Estudios" accent="#a78bfa"` y timeline (`border-left` violeta) de `profile.education` mostrando título, institución y `detail`.
- `ExperienceSection`: `<section id="experiencia">` con timeline agrupado por `experienceGroups`; cada grupo muestra su `title` como subtítulo y cada `item` rol, organización, período y lista de viñetas.
- `SkillsSection`: `<section id="conocimientos">` con `profile.skills` en grid de tarjetas (título + descripción).
- `AchievementsSection`: `<section id="logros">` con grid 2 columnas de tarjetas degradadas violeta/rosa/naranja/cian; icono, título y descripción de cada `profile.achievements`.
- `ContactFooter`: `<section id="contacto">` con ubicación, teléfono (`tel:`), email (`mailto:`), enlace GitHub y disponibilidad; footer con "Hecho con ❤️ · 2026".

No borrar `Header.tsx` en esta task: `App.tsx` aún lo importa; se elimina en Task 4.

- [ ] **Step 4: Verificar compilación**

Run: `cd /tmp/opencode/devhub && npm run build`
Expected: exit 0 sin errores de TypeScript (los componentes nuevos todavía no se usan, pero deben compilar).

- [ ] **Step 5: Commit**

```bash
git -C /tmp/opencode/devhub add src/components
git -C /tmp/opencode/devhub commit -m "feat: add portfolio section components"
git -C /tmp/opencode/devhub push origin master
```

### Task 3: Vista CV imprimible y CSS de impresión

**Files:**
- Create: `src/components/CvView.tsx`
- Create: `src/data/cv-css.test.ts`
- Modify: `src/index.css`

**Interfaces:**
- Consumes: `profile` de `src/data/profile.ts`.
- Produces: `CvView({ onClose }: { onClose: () => void })`; contenedor raíz `id="cv-print"`, botones con clase `no-print`, ítems con clase `cv-item`.

- [ ] **Step 1: Escribir el test fallante del CSS de impresión**

```ts
// src/data/cv-css.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8')

test('index.css define impresión limpia del CV', () => {
  assert.match(css, /@media\s+print/)
  assert.match(css, /#cv-print/)
  assert.match(css, /\.no-print/)
  assert.match(css, /break-inside:\s*avoid/)
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `cd /tmp/opencode/devhub && node --test src/data/cv-css.test.ts`
Expected: FAIL (no existe la regla `@media print` / `#cv-print`).

- [ ] **Step 3: Añadir CSS de impresión en `src/index.css`**

Al final de `src/index.css` agregar `@media print` con: `@page { margin: 14mm; }`; fondo blanco en `html, body`; `.no-print { display: none !important; }`; `#cv-print` en modo estático con fondo blanco y sin padding de pantalla; `.cv-sheet` sin sombra/borde y ancho completo; `#cv-print .cv-item { break-inside: avoid; }`; enlaces en negro sin subrayado.

- [ ] **Step 4: Ejecutar y confirmar que pasa**

Run: `cd /tmp/opencode/devhub && node --test src/data/cv-css.test.ts`
Expected: PASS.

- [ ] **Step 5: Implementar `CvView.tsx`**

Contenedor raíz `id="cv-print"` a pantalla completa con fondo `#09090f` y hoja blanca `max-width: 210mm`, texto `#111827`. Barra superior `no-print` con botones "Volver" (`onClose`) e "Imprimir / Guardar PDF" (`window.print()`). Dentro de la hoja: nombre completo `profile.name`, contacto permitidos (ubicación, teléfono, email, GitHub, disponibilidad), Perfil Profesional (`profile.summary`), Estudios y Certificaciones (`profile.education`), Conocimientos Técnicos (`profile.skills`), Experiencia Laboral (`profile.experienceGroups` con viñetas) y Logros (`profile.achievements`). Cada ítem de educación/experiencia/logro con clase `cv-item`.

- [ ] **Step 6: Commit**

```bash
git -C /tmp/opencode/devhub add src/components/CvView.tsx src/data/cv-css.test.ts src/index.css
git -C /tmp/opencode/devhub commit -m "feat: add printable CV view and print styles"
git -C /tmp/opencode/devhub push origin master
```

### Task 4: Ensamblar la página, restilizar y verificar en navegador

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/RepoCard.tsx`
- Modify: `src/components/FilterBar.tsx`
- Delete: `src/components/Header.tsx`
- Modify: `src/index.css` (tokens de tema si hace falta)

**Interfaces:**
- Consumes: `useRepos`, `deriveCategories`, `resolveActiveCategory`, `deriveStats`, `profile`, `Nav`, `Hero`, `StatsGrid`, `SectionTitle`, `ExperienceSection`, `EducationSection`, `SkillsSection`, `AchievementsSection`, `ContactFooter`, `CvView`, `FilterBar`, `RepoCard`.
- Produces: página completa y vista CV alternables con estado `showCv`.

- [ ] **Step 1: Reescribir `src/App.tsx`**

Estado `showCv` (`useState(false)`). Si `showCv`, renderizar `<CvView onClose={() => setShowCv(false)} />` y nada más. Si no, renderizar `<div className="...bg-[#09090f] text-white">` con `Nav`, `Hero`, `StatsGrid` (con `stats = deriveStats(data)`, `educationCount = profile.education.length`, `achievementsCount = profile.achievements.length`), secciones (`id="proyectos"` con `FilterBar` + grid de `RepoCard` y estados loading/error/empty existentes), `EducationSection`, `ExperienceSection`, `SkillsSection`, `AchievementsSection`, `ContactFooter`. Mantener el fondo animado/partículas adaptado a la paleta nueva y el manejo de `error`/`fromCache` de `useRepos`.

- [ ] **Step 2: Restilizar `RepoCard.tsx` y `FilterBar.tsx` sin cambiar interfaces**

Paleta oscura + acentos vivos; tarjetas `rgba(255,255,255,0.05)`, borde `rgba(255,255,255,0.08)`, radio 12–14 px, degradados de acento en icono y hover. Mantener props, descargas (`a[download]`), `stopPropagation`, enlace demo y comportamiento de filtros.

- [ ] **Step 3: Build local**

Run: `cd /tmp/opencode/devhub && npm run build`
Expected: exit 0, sin errores de TypeScript.

- [ ] **Step 4: Push y verificar Vercel**

Push a `master`, esperar el status de Vercel del commit y confirmar `success`.

- [ ] **Step 5: Verificar en navegador con Playwright**

Servir `dist` localmente y comprobar: (a) secciones `#inicio`, `#proyectos`, `#estudios`, `#experiencia`, `#conocimientos`, `#logros`, `#contacto` existen y los enlaces del nav apuntan a ellas; (b) 20 tarjetas de repos y 17 enlaces `a[download]`; (c) stats muestran 20 y 17; (d) "CV" abre `#cv-print` con nombre completo, "Iplacex" y `7QT6FSC3UFOK`, sin datos sensibles; (e) "Volver" retorna a la página; (f) sin errores de consola.

- [ ] **Step 6: Commit**

```bash
git -C /tmp/opencode/devhub add src/App.tsx src/components/RepoCard.tsx src/components/FilterBar.tsx src/components/Header.tsx
git -C /tmp/opencode/devhub commit -m "feat: assemble personal portfolio with printable CV"
git -C /tmp/opencode/devhub push origin master
```
