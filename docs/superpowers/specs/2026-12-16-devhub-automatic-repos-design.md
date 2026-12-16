# DevHub automático — diseño

Fecha: 2026-12-16

## Intención y por qué

Quieres una página personal que liste **todas** tus repositorios de GitHub y sus archivos descargables (APK/EXE), sin tener que editar nada cuando creas o borras un repo. Hoy `devhub` es un link-in-bio con la lista escrita a mano en `src/data/projects.ts`, así que queda desactualizado. La web debe reflejar el estado real de GitHub cada vez que se abre.

Los 3 repos que eran privados (`devhub`, `fotocard-studio`, `nuestra-noche`) ya se hicieron públicos, así que no hace falta token ni backend.

## Objetivos

- Mostrar los 20 repos automáticamente, con sus datos reales: nombre, descripción, lenguaje, estrellas, forks, fecha de actualización y topics.
- Mostrar los archivos descargables de cada repo desde sus GitHub Releases, con nombre, tamaño y enlace directo de descarga.
- Que un repo nuevo aparezca solo, y que un repo borrado desaparezca solo, sin tocar código ni esperar a un despliegue.
- Conservar la estética actual de `devhub` (fondo animado, partículas, tarjetas con tilt, filtros por categoría, PWA).

## No objetivos

- Token, backend, servidor propio, base de datos ni panel de administración.
- GitHub Actions ni regeneración de archivos estáticos.
- Mostrar repos privados (ya no los hay) ni información que GitHub no expone públicamente.
- Cambiar el stack: se mantiene React 19 + Vite 8 + Tailwind 4 + vite-plugin-pwa + Vercel.

## Anti-objetivos (qué sería un fallo aunque funcione)

- Dejar nombres de repos o URLs de descarga escritos a mano en el código.
- Mostrar un repo que ya fue borrado (datos stale sin reconciliar).
- Meter un token en el bundle del navegador.

## Restricciones

- El equipo local es muy limitado (Celeron N4500 de 2 núcleos, 3,6 GB de RAM, eMMC); el build debe seguir ocurriendo en Vercel, no en local.
- Los cambios se suben al repo con la API de GitHub; no se instalan dependencias en local.
- La API pública de GitHub permite 60 peticiones/hora por IP sin autenticar.

## Enfoques considerados

1. **Lectura en vivo desde el navegador (elegido).** La página consulta la REST API de GitHub al cargar. Cero configuración, siempre actualizada, y un repo borrado desaparece solo. Coste: límite de 60 peticiones/hora por IP, mitigado con cache local de 30 minutos y una sola petición por repo.
2. **Función serverless en Vercel con token.** 5000 peticiones/hora y una sola llamada desde el navegador, pero exige crear un token y configurarlo en Vercel (paso manual del usuario) y el despliegue deja de ser estático. Descartado porque los repos ya son públicos.
3. **GitHub Actions que genera un JSON estático cada hora.** Muy rápido y sin peticiones en tiempo real, pero con hasta 1 hora de retraso al crear o borrar un repo. Descartado por el requisito de actualización inmediata.

## Diseño (detalles ya decididos)

### Capa de datos — `src/data/github.ts` (nuevo)

Reemplaza a `src/data/projects.ts` como fuente de datos.

- Tipos nuevos:
  - `Repo`: `id`, `name`, `description`, `html_url`, `homepage`, `language`, `stargazers_count`, `forks_count`, `updated_at`, `topics`, `fork`, `archived`.
  - `Download`: `name`, `size`, `browser_download_url`, `content_type`.
  - `RepoWithDownloads extends Repo { downloads: Download[] }`.
- Flujo:
  1. `GET https://api.github.com/users/whustafree/repos?per_page=100&sort=updated&type=owner` → repos.
  2. Por cada repo, `GET /repos/whustafree/{repo}/releases?per_page=1` → el release más reciente y sus `assets`.
  3. Mapear los assets a `Download`, filtrando por extensión en una lista corta: `.apk`, `.exe`, `.msi`, `.aab`, `.flatpak`, `.AppImage`, `.deb`, `.dmg`. Otros archivos (por ejemplo `version.txt`, `version.json`) se ignoran.
- Cache en `localStorage` con clave versionada (`devhub:repos:v1`) y TTL de 30 minutos:
  - Al cargar se pinta primero la cache (si existe) y después se revalida en segundo plano.
  - La respuesta fresca **reemplaza** a la cache, así que un repo borrado desaparece.
  - Si la petición falla, se conserva el último dato bueno y se muestra un indicador discreto de "datos guardados".
- Una sola petición en vuelo a la vez (promesa compartida) para evitar duplicados por el doble render de React StrictMode.
- Botón "Actualizar" con throttling de 60 segundos para forzar la recarga.

### Interfaces — `src/App.tsx`, `src/components/` (se mantiene la estética)

- Cabecera con avatar, nombre y enlace al perfil de GitHub; contador de repos con la animación `useCountUp` actual.
- Filtros derivados **en tiempo de ejecución**: `Todos`, `Con descargas`, y los lenguajes que aparezcan en los datos. Un repo o lenguaje nuevo aparece solo.
- Tarjeta de repo (adaptar el `LinkButton` actual): nombre, descripción, puntos de lenguaje, estrellas, forks, fecha relativa y chips de topics. Enlace principal al repo en GitHub; si tiene `homepage`, un enlace secundario a la demo.
- Sección de descargas dentro de la tarjeta: una fila por archivo con icono según extensión, nombre legible, tamaño en MB y botón de descarga directa (`browser_download_url`, `target="_blank"`, `rel="noopener"`).
- Estados: carga con skeletons, error con mensaje y botón de reintento, y vacío cuando no hay repos.
- Se conservan: fondo animado, partículas, tilt al pasar el ratón, fade-in escalonado y PWA.

### Despliegue

- Sin cambios en `vercel.json`: sigue siendo un build estático de Vite en Vercel.
- Los archivos se suben a `master` con la API de GitHub; Vercel reconstruye automáticamente.

## Verificación

- Comprobar que los archivos subieron y que no queda `projects.ts` importado desde `App.tsx`.
- Probar la función de mapeo de datos con un pequeño script sin dependencias (Node puro) usando una respuesta real de la API.
- Obtener la URL de despliegue de Vercel desde los statuses del último commit y verificar que la página carga.

## Lo que queda para el implementador

- Elegir los nombres exactos de los componentes nuevos y decidir si se extraen a `src/components/` o se dejan en `App.tsx` (se recomienda extraerlos para no inflar un archivo que ya tiene 681 líneas).
- Ajustar colores e iconos concretos al gusto del usuario durante la revisión visual.
