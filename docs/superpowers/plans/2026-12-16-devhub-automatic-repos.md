# DevHub automático Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convertir `devhub` en una web que muestre automáticamente los 20 repos de `whustafree` y sus descargables de GitHub Releases, sin lista escrita a mano.

**Architecture:** Capa pura de tipos/mapeo (`github-types.ts`, `github-map.ts`) → loader con cache localStorage (`github-loader.ts`) → hook React con fetch real (`github.ts`) → componentes presentacionales → `App.tsx`. La página consulta la REST API de GitHub en vivo; la cache se pinta primero y se reemplaza con la respuesta fresca, así un repo creado aparece y uno borrado desaparece sin redeploy.

**Tech Stack:** React 19, Vite 8, Tailwind 4, vite-plugin-pwa, Vercel (build estático), Node 24 para tests `node:test` con type-stripping nativo.

**Spec:** `docs/superpowers/specs/2026-12-16-devhub-automatic-repos-design.md`

## Global Constraints

- Stack sin cambios: React 19 + Vite 8 + Tailwind 4 + vite-plugin-pwa + Vercel. `vercel.json` no se modifica.
- Sin token, sin backend, sin GitHub Actions. Solo REST API pública de GitHub (límite 60 peticiones/hora por IP).
- Usuario fijo: `whustafree$. Repos: `GET https://api.github.com/users/whustafree/repos?per_page=100&sort=updated&type=owner`. Perfil: `GET https://api.github.com/users/whustafree`. Releases: `GET https://api.github.com/repos/whustafree/{name}/releases?per_page=1`.
- Cache `localStorage`: clave `devhub:repos:v1`, TTL `30 * 60 * 1000` ms, throttle de recarga `60_000` ms.
- Extensiones descargables exactas: `.apk`, `.exe`, `.msi`, `.aab`, `.flatpak`, `.AppImage`, `.deb`, `.dmg`. Ignorar `version.txt` y `version.json`.
- Rama: `master`. Los cambios se suben con git desde `/tmp/opencode/devhub` (checkout ya clonado). El build lo hace Vercel, nunca en local (equipo con 2 núcleos y 3,6 GB de RAM).
- Copiar en la interfaz el estilo actual: fondo `animated-bg`, partículas, tilt, fade-in escalonado, `useCountUp`.

## Review Focus

- **Repo sin releases:** debe renderizar tarjeta sin sección de descargas. Pin: test de `mergeReposWithDownloads` con releases vacío en Task 1 + comprobación en vivo de `hex6-vue` en Task 4.
- **Asset no instalable** (`version.txt`, `version.json`): debe ignorarse. Pin: test de `mapDownloads` en Task 1.
- **Repo borrado en GitHub:** debe desaparecer al revalidar. Pin: test de reemplazo de cache en Task 2.
- **Fallo de red / límite de API:** debe conservar los últimos datos buenos y marcar `fromCache`, sin pantalla rota. Pin: test de `createLoader` con fetcher que rechaza en Task 2.
- **Repo nuevo con lenguaje nunca visto:** debe aparecer solo en los filtros. Pin: test de `deriveCategories` en Task 1.

---

### Task 1: Tipos y mapeo puro

**Files:**
- Create: `src/data/github-types.ts`
- Create: `src/data/github-map.ts`
- Create: `src/data/github-map.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces: `ApiRepo`, `ApiAsset`, `ApiRelease`, `ApiProfile`, `Download`, `DownloadKind`, `Repo`, `RepoWithDownloads`, `Profile`; funciones `getDownloadKind(name: string): DownloadKind | null`, `mapDownloads(assets: ApiAsset[]): Download[]`, `mapRepo(api: ApiRepo): Repo`, `mergeReposWithDownloads(repos: ApiRepo[], releases: Record<string, ApiRelease | null>): RepoWithDownloads[]`, `formatSize(bytes: number): string`, `relativeTime(iso: string, now: number): string`, `languageColor(language: string | null): string`, `deriveCategories(repos: RepoWithDownloads[]): string[]`.

- [ ] **Step 1: Preparar git y escribir el test fallante**

```bash
git -C /tmp/opencode/devhub config user.name whustafree
git -C /tmp/opencode/devhub config user.email whustafree@users.noreply.github.com
```

```ts
// src/data/github-map.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getDownloadKind, mapDownloads, mapRepo, mergeReposWithDownloads, formatSize, relativeTime, languageColor, deriveCategories } from './github-map.ts'

test('getDownloadKind reconoce extensiones y descarta version files', () => {
  assert.equal(getDownloadKind('Glucora.apk'), 'apk')
  assert.equal(getDownloadKind('FotoCard.Studio.Setup.0.1.0.exe'), 'exe')
  assert.equal(getDownloadKind('GameRadar-v2.9.1-release.apk'), 'apk')
  assert.equal(getDownloadKind('GameRadar-v2.9.1.aab'), 'aab')
  assert.equal(getDownloadKind('imprimirfotos-0.1.0.flatpak'), 'flatpak')
  assert.equal(getDownloadKind('foo.AppImage'), 'appimage')
  assert.equal(getDownloadKind('version.txt'), null)
  assert.equal(getDownloadKind('version.json'), null)
})

test('mapDownloads filtra no instalables y conserva url y tamaño', () => {
  const assets = [
    { name: 'App.apk', size: 1048576, browser_download_url: 'https://x/App.apk', content_type: 'application/vnd.android.package-archive' },
    { name: 'version.json', size: 12, browser_download_url: 'https://x/version.json', content_type: 'application/json' },
  ]
  assert.deepEqual(mapDownloads(assets), [
    { name: 'App.apk', size: 1048576, browser_download_url: 'https://x/App.apk', kind: 'apk' },
  ])
})

test('mapRepo rellena descripción vacía', () => {
  const api = { id: 1, name: 'r', description: null, html_url: 'https://github.com/whustafree/r', homepage: null, language: null, stargazers_count: 0, forks_count: 0, updated_at: '2026-12-16T00:00:00Z', topics: [], fork: false, archived: false, owner: { login: 'whustafree', avatar_url: 'a', html_url: 'h' } }
  assert.equal(mapRepo(api).description, '')
})

test('mergeReposWithDownloads adjunta downloads solo al repo con release', () => {
  const base = { description: 'd', html_url: 'u', homepage: null, language: null, stargazers_count: 0, forks_count: 0, updated_at: '2026-12-16T00:00:00Z', topics: [], fork: false, archived: false, owner: { login: 'whustafree', avatar_url: 'a', html_url: 'h' } }
  const repos = [{ ...base, id: 1, name: 'con' }, { ...base, id: 2, name: 'sin' }]
  const releases = { con: { tag_name: 'v1', published_at: '2026-12-16T00:00:00Z', assets: [{ name: 'a.apk', size: 1, browser_download_url: 'u', content_type: 'x' }] }, sin: null }
  const out = mergeReposWithDownloads(repos, releases)
  assert.deepEqual(out.map(r => r.name), ['con', 'sin'])
  assert.equal(out[0].downloads.length, 1)
  assert.deepEqual(out[1].downloads, [])
})

test('formatSize y relativeTime usan formato español', () => {
  assert.equal(formatSize(1048576), '1,0 MB')
  assert.equal(formatSize(1572864), '1,5 MB')
  assert.equal(formatSize(0), '0,0 MB')
  assert.equal(relativeTime('2026-12-16T00:00:00Z', Date.parse('2026-12-16T00:30:00Z')), 'hace 30 min')
  assert.equal(relativeTime('2026-12-16T00:00:00Z', Date.parse('2026-12-16T02:00:00Z')), 'hace 2 h')
  assert.equal(relativeTime('2026-12-14T00:00:00Z', Date.parse('2026-12-16T00:00:00Z')), 'hace 2 d')
})

test('languageColor y deriveCategories', () => {
  assert.equal(languageColor('TypeScript'), '#3178c6')
  assert.equal(languageColor(null), '#64748b')
  const base = { id: 0, name: 'x', description: 'd', html_url: 'u', homepage: null, stargazers_count: 0, forks_count: 0, updated_at: '2026-12-16T00:00:00Z', topics: [], fork: false, archived: false, downloads: [] }
  const repos = [
    { ...base, id: 1, language: 'TypeScript' },
    { ...base, id: 2, language: null },
    { ...base, id: 3, language: 'Kotlin', downloads: [{ name: 'a.apk', size: 1, browser_download_url: 'u', kind: 'apk' as const }] },
  ]
  assert.deepEqual(deriveCategories(repos), ['all', 'downloads', 'Kotlin', 'TypeScript'])
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `cd /tmp/opencode/devhub && node --test src/data/github-map.test.ts`
Expected: FAIL (módulo `./github-map.ts` no existe).

- [ ] **Step 3: Implementar tipos y funciones**

En `src/data/github-types.ts` declarar las interfaces exactas de la sección Interfaces, con `Download = { name: string; size: number; browser_download_url: string; kind: DownloadKind }` y `RepoWithDownloads extends Repo { downloads: Download[] }`.

En `src/data/github-map.ts` implementar las 8 funciones con las firmas dadas. `getDownloadKind` compara la extensión en minúsculas; `formatSize` usa `Intl.NumberFormat('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })` sobre `bytes / 1048576` y añade ` MB`; `relativeTime` usa los tramos min/hora/día y fecha `dd/mm/aaaa` para más de 30 días; `deriveCategories` devuelve `['all','downloads', ...lenguajes únicos no nulos ordenados con localeCompare]`.

- [ ] **Step 4: Ejecutar y confirmar que pasa**

Run: `cd /tmp/opencode/devhub && node --test src/data/github-map.test.ts`
Expected: PASS (7 tests).

- [ ] **Step 5: Commit**

```bash
git -C /tmp/opencode/devhub add src/data/github-types.ts src/data/github-map.ts src/data/github-map.test.ts
git -C /tmp/opencode/devhub commit -m "feat: add GitHub data types and pure mapping"
git -C /tmp/opencode/devhub push origin master
```

### Task 2: Loader con cache y revalidación

**Files:**
- Create: `src/data/github-loader.ts`
- Create: `src/data/github-loader.test.ts`
- Create: `src/data/github.ts`
- Delete: `src/data/projects.ts`

**Interfaces:**
- Consumes: todos los tipos y `mergeReposWithDownloads` de Task 1.
- Produces: `CACHE_KEY = 'devhub:repos:v1'`, `CACHE_TTL_MS = 1800000`, `REFRESH_THROTTLE_MS = 60000`; `KeyValueStorage = { getItem(key: string): string | null; setItem(key: string, value: string): void }`; `CachedData = { savedAt: number; data: RepoWithDownloads[]; profile: Profile | null }`; `LoadResult = { data: RepoWithDownloads[]; profile: Profile | null; fromCache: boolean; error: string | null }`; `createCache(storage: KeyValueStorage, now?: () => number): { read(): CachedData | null; write(data: CachedData): void }`; `createLoader(deps: { fetchAll: () => Promise<{ repos: RepoWithDownloads[]; profile: Profile }>; storage: KeyValueStorage; now?: () => number }): { load(force?: boolean): Promise<LoadResult> }`; `fetchAllFromGitHub(): Promise<{ repos: RepoWithDownloads[]; profile: Profile }>`; `useRepos(): { data: RepoWithDownloads[]; profile: Profile | null; status: 'loading' | 'ready'; fromCache: boolean; error: string | null; refresh: () => void }`.

- [ ] **Step 1: Escribir el test fallante del cache y loader**

```ts
// src/data/github-loader.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createCache, createLoader, CACHE_TTL_MS } from './github-loader.ts'

function mem(): { getItem(k: string): string | null; setItem(k: string, v: string): void; map: Map<string, string> } {
  const map = new Map<string, string>()
  return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => { map.set(k, v) } }
}
const repo = (id: number) => ({ id, name: 'r' + id, description: 'd', html_url: 'u', homepage: null, language: null, stargazers_count: 0, forks_count: 0, updated_at: '2026-12-16T00:00:00Z', topics: [], fork: false, archived: false, downloads: [] })
const profile = { login: 'whustafree', name: 'Gustavo', bio: 'dev', avatar_url: 'a', html_url: 'h', public_repos: 20 }

test('cache: vacío, escrito, expirado y corrupto', () => {
  let t = 1000
  const s = mem(); const c = createCache(s, () => t)
  assert.equal(c.read(), null)
  c.write({ savedAt: t, data: [repo(1)], profile })
  assert.equal(c.read()?.data.length, 1)
  t += CACHE_TTL_MS + 1
  assert.equal(c.read(), null)
  s.setItem('devhub:repos:v1', '{roto')
  assert.equal(createCache(s, () => 1000).read(), null)
})

test('loader: primera carga llama fetch y escribe cache', async () => {
  let n = 0
  const s = mem()
  const l = createLoader({ storage: s, fetchAll: async () => { n++; return { repos: [repo(1), repo(2)], profile } } })
  const r = await l.load()
  assert.equal(n, 1); assert.equal(r.data.length, 2); assert.equal(r.fromCache, false); assert.equal(r.error, null)
  assert.equal(createCache(s, () => 1000).read()?.data.length, 2)
})

test('loader: segunda carga dentro de TTL no llama fetch', async () => {
  let n = 0
  const s = mem()
  const l = createLoader({ storage: s, fetchAll: async () => { n++; return { repos: [repo(1)], profile } } })
  await l.load(); const r = await l.load()
  assert.equal(n, 1); assert.equal(r.fromCache, true)
})

test('loader: force y expiración llaman fetch', async () => {
  let n = 0; let t = 1000
  const s = mem()
  const l = createLoader({ storage: s, now: () => t, fetchAll: async () => { n++; return { repos: [repo(1)], profile } } })
  await l.load(); await l.load(true)
  t += CACHE_TTL_MS + 1
  await l.load()
  assert.equal(n, 3)
})

test('loader: datos frescos reemplazan cache (repo borrado desaparece)', async () => {
  const s = mem(); let repos = [repo(1), repo(2)]
  const l = createLoader({ storage: s, fetchAll: async () => ({ repos, profile }) })
  await l.load(); repos = [repo(1)]; const r = await l.load(true)
  assert.deepEqual(r.data.map(x => x.name), ['r1'])
})

test('loader: fallo con cache conserva datos y marca fromCache', async () => {
  const s = mem()
  const l = createLoader({ storage: s, fetchAll: async () => ({ repos: [repo(1)], profile }) })
  await l.load()
  const f = createLoader({ storage: s, fetchAll: async () => { throw new Error('rate limit') } })
  const r = await f.load(true)
  assert.equal(r.data.length, 1); assert.equal(r.fromCache, true); assert.match(r.error ?? '', /rate limit/)
})

test('loader: fallo sin cache rechaza', async () => {
  const l = createLoader({ storage: mem(), fetchAll: async () => { throw new Error('sin red') } })
  await assert.rejects(() => l.load(), /sin red/)
})
```

- [ ] **Step 2: Ejecutar y confirmar que falla**

Run: `cd /tmp/opencode/devhub && node --test src/data/github-loader.test.ts`
Expected: FAIL (módulo `./github-loader.ts` no existe).

- [ ] **Step 3: Implementar `github-loader.ts`**

Exportar las constantes exactas. `createCache.read` parsea JSON, devuelve `null` si `now() - savedAt > CACHE_TTL_MS` o si el JSON es inválido. `createLoader.load(force)`: si no es `force` y hay cache vigente, devuelve `{ ...cache, fromCache: true, error: null }`; si no, llama `fetchAll`, escribe cache con `savedAt: now()` y devuelve `fromCache: false`; si `fetchAll` falla y hay cache, devuelve la cache con `error: String(e)` y `fromCache: true`; si no hay cache, propaga el error. Compartir una sola promesa en vuelo dentro de cada loader.

- [ ] **Step 4: Ejecutar y confirmar que pasa**

Run: `cd /tmp/opencode/devhub && node --test src/data/github-loader.test.ts`
Expected: PASS (7 tests).

- [ ] **Step 5: Implementar `github.ts` y borrar `projects.ts`**

`fetchAllFromGitHub`: pedir perfil y repos con `fetch`, validar `response.ok`, pedir los releases de cada repo en `Promise.all`, pasar por `mergeReposWithDownloads`. `useRepos`: crear loader con `localStorage`, cargar en `useEffect`, exponer `refresh` con throttle de `REFRESH_THROTTLE_MS`, y manejar el rechazo poniendo `status: 'ready'` con `error`.

- [ ] **Step 6: Commit**

```bash
git -C /tmp/opencode/devhub add src/data/github-loader.ts src/data/github-loader.test.ts src/data/github.ts
git -C /tmp/opencode/devhub rm src/data/projects.ts
git -C /tmp/opencode/devhub commit -m "feat: live GitHub loader with local cache"
git -C /tmp/opencode/devhub push origin master
```

### Task 3: Componentes y hooks de UI

**Files:**
- Create: `src/hooks/useSmoothMouse.ts`
- Create: `src/hooks/useCountUp.ts`
- Create: `src/components/Header.tsx`
- Create: `src/components/FilterBar.tsx`
- Create: `src/components/RepoCard.tsx`

**Interfaces:**
- Consumes: `Profile`, `RepoWithDownloads`, `formatSize`, `relativeTime`, `languageColor` de Tasks 1-2.
- Produces: `Header({ profile, total }: { profile: Profile | null; total: number })`; `FilterBar({ categories, active, onChange }: { categories: string[]; active: string; onChange: (category: string) => void })`; `RepoCard({ repo, index, mounted }: { repo: RepoWithDownloads; index: number; mounted: boolean })`; `useSmoothMouse(): { x: number; y: number }`; `useCountUp(target: number, duration?: number): number`.

- [ ] **Step 1: Mover los hooks existentes desde `App.tsx` a `src/hooks/`**

Copiar `useSmoothMouse` y `useCountUp` tal cual desde `src/App.tsx` (líneas 1-70) a los dos archivos nuevos, exportándolos con nombre. No cambiar su lógica.

- [ ] **Step 2: Crear `Header.tsx`**

Usar `profile?.avatar_url` como imagen, `profile?.name ?? profile?.login ?? 'whustafree'` como título, `profile?.bio` como subtítulo y enlace a `profile?.html_url`. Mostrar `total` con `useCountUp`. Mantener clases `animated-bg` y el estilo de la cabecera actual.

- [ ] **Step 3: Crear `FilterBar.tsx`**

Renderizar un botón por categoría con `active` resaltado y `onChange(c)` al pulsar. Sin lógica de negocio: las categorías vienen derivadas.

- [ ] **Step 4: Crear `RepoCard.tsx`**

Adaptar el `LinkButton` actual (líneas 310-470 de `App.tsx`): conservar tilt, fade-in escalonado con `index` y `mounted`. Enlace principal a `repo.html_url`; si `repo.homepage` existe, enlace secundario "Demo". Mostrar descripción, punto de color con `languageColor`, estrellas, forks, `relativeTime` y chips de `topics`. Si `repo.downloads.length > 0`, renderizar la sección de descargas: una fila por `Download` con icono según `kind`, nombre, `formatSize(size)` y `<a href={browser_download_url} target="_blank" rel="noopener noreferrer" download>`. Si no hay descargas, no renderizar la sección.

- [ ] **Step 5: Verificar compilación remota**

Push de esta task y comprobar que el check de Vercel del commit termina en success (sin errores de TypeScript). Expected: build OK.

- [ ] **Step 6: Commit**

```bash
git -C /tmp/opencode/devhub add src/hooks src/components
git -C /tmp/opencode/devhub commit -m "feat: add header, filters and repo card components"
git -C /tmp/opencode/devhub push origin master
```

### Task 4: Ensamblar App y verificar en vivo

**Files:**
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useRepos`, `deriveCategories` de Task 2; `Header`, `FilterBar`, `RepoCard`, `useSmoothMouse` de Task 3.
- Produces: aplicación renderizada en `#root`.

- [ ] **Step 1: Reescribir `src/App.tsx`**

Eliminar la importación de `projects` y el estado local de datos. Usar `const { data, profile, status, fromCache, error, refresh } = useRepos()`, `const categories = deriveCategories(data)`, y filtrar por `active === 'downloads' ? r.downloads.length > 0 : active === 'all' ? data : data.filter(r => r.language === active)`. Renderizar partículas con `useSmoothMouse`, `Header`, `FilterBar`, lista de `RepoCard` y el footer actual. Estados: skeleton mientras `status === 'loading' y sin datos`; si `error`, aviso discreto con botón `refresh`; si `fromCache`, etiqueta "datos guardados"; si `data.length === 0`, mensaje "No hay repositorios".

- [ ] **Step 2: Verificar build y despliegue**

Push y esperar a que el commit tenga status de Vercel en success. Obtener la URL del deployment desde los statuses del commit con `gh api repos/whustafree/devhub/commits/<sha>/statuses`.

- [ ] **Step 3: Verificar en navegador con Playwright**

Abrir la URL del deployment. Comprobar: (a) aparecen 20 tarjetas, (b) la tarjeta de `NEON-PC-CONTROL` muestra `NEON-PC-CONTROL-Setup.exe` y `NEON-PC-CONTROL.apk`, (c) `hex6-vue` no muestra sección de descargas, (d) el filtro "Con descargas" reduce la lista a los repos con assets, (e) no hay errores en consola.

- [ ] **Step 4: Commit final**

```bash
git -C /tmp/opencode/devhub add src/App.tsx
git -C /tmp/opencode/devhub commit -m "feat: compose App with live repo list"
git -C /tmp/opencode/devhub push origin master
```
