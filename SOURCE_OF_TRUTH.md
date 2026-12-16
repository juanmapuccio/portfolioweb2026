# Fuente de verdad del repo

Este archivo es la referencia principal del proyecto: qué es, cómo está construido, qué reglas sigue, dónde está el diseño y cómo acceder a la memoria (Engram) y al mapa del código (CodeGraph).

> **Precedencia:** si algo de `README.md` o `AGENTS.md` contradice este archivo, manda este archivo. Ambos tienen partes desactualizadas (mencionan Tailwind, otra paleta y componentes que ya no existen).

## Camino rápido

1. `bun install` (instala dependencias y los hooks de git).
2. `bun run dev` → http://localhost:4321 (si el puerto responde con otro sitio, revisar qué proceso lo ocupa).
3. Trabajar en una rama nueva desde `master`, nunca en `master`.
4. Antes del push: `bun run lhci` si el cambio toca la UI. El hook de push ya corre build y tests.
5. Abrir un PR. Se integra solo con el CI (`build`) en verde.

---

## 1. Contexto

| Tema | Detalle |
|------|---------|
| Qué es | Portfolio y CV de Juan Manuel Puccio, contado como un manga corto: un capítulo por cinturón de taekwon-do. |
| Para quién | Reclutadores de soporte IT, administración y desarrollo. Se abre mucho desde un QR en el celular. |
| Producción | https://juanpuccio.vercel.app. Todo lo que entra a `master` se publica solo en Vercel. |
| Idiomas | `es` (por defecto, sin prefijo), `en` (`/en/`) y `pt` (`/pt/`). |
| Estrategia y tono | [`PRODUCT.md`](PRODUCT.md). Copy: fortalezas honestas, sin listar defectos. |

## 2. Cómo está construido

| Capa | Herramienta | Dónde |
|------|-------------|-------|
| Framework | Astro 7, sitio estático, TypeScript estricto | `astro.config.mjs`, `tsconfig.json` |
| Páginas | Inicio y CV rápido por idioma | `src/pages/` (`index`, `cv`, `en/`, `pt/`) |
| Layout | Uno solo, con SEO, fuentes y metadatos | `src/layouts/TulLayout.astro` |
| Componentes | Secciones del manga (hero, capítulos, cinturón negro, cierre) | `src/components/tul/` |
| Contenido | Datos tipados por idioma | `src/data/*.ts` |
| Textos de interfaz | Diccionario `es` / `en` / `pt` | `src/i18n/ui.ts` |
| Animación | GSAP + ScrollTrigger, único motor de scroll | `src/scripts/tul.ts` y demás `src/scripts/*.ts` |
| 3D | Libro manga del hero en WebGL puro, sin librerías. Sin WebGL, con poca potencia o con movimiento reducido, muestra el retrato. | `src/scripts/heroBook.ts`, `heroBookScene.ts` |
| Estilos | Tokens y base CSS | `src/styles/tul/tokens.css`, `base.css` |
| Íconos | Phosphor, insertados en el build | `src/components/tul/Icon.astro` |
| CV en PDF | Un PDF por idioma | `public/cv/`, mapeados en `src/data/cvSheet.ts` (`CV_PDF`) |
| Extras | Sitemap, QR generado en el build | `@astrojs/sitemap`, `qrcode` |

**Entorno:** Bun 1.4.5 es el **único** gestor de paquetes (`bun.lock`). Node 22.

## 3. Comandos

| Comando | Qué hace |
|---------|----------|
| `bun run dev` | Servidor local |
| `bun run check` | Revisión de tipos (`astro check`) |
| `bun run build` | Build de producción en `dist/` |
| `bun test` | Todos los tests (`tests/`). Los que leen `dist/` se saltan si no hubo build. |
| `bun run lhci` | Lighthouse en `/`, `/en/` y `/pt/`. Reportes en `.lighthouseci/reports` |
| `bun run preview` | Sirve el build local |

## 4. Pipeline (local y GitHub)

| Momento | Qué corre | Configurado en |
|---------|-----------|----------------|
| `git commit` | `astro check` | `lefthook.yml` |
| `git push` | build y luego `bun test` | `lefthook.yml` |
| PR y push a `master` | install → check → build → test → Lighthouse, y los reportes quedan como artefacto | `.github/workflows/ci.yml` (job `build`) |
| Semanal | PRs de Dependabot para Bun y GitHub Actions | `.github/dependabot.yml` |
| Siempre | CodeQL (seguridad) y preview de Vercel por PR | GitHub y Vercel |

**Umbrales de Lighthouse** (mediana de 3 corridas, perfil móvil), en `lighthouserc.json`: rendimiento ≥ 80; accesibilidad, buenas prácticas y SEO ≥ 95.

**Protección de `master`** (ruleset "Protect master" en GitHub): exige PR, exige el check `build` de GitHub Actions en verde, y bloquea force-push y borrado.

## 5. Reglas

### Qué hacer

- Trabajar en una rama y entregar por PR. Commits con Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`, `test:`).
- Poner todo texto en `src/i18n/ui.ts` o `src/data/`, siempre en los tres idiomas.
- Tomar colores, espacios y tipografía de los tokens (`DESIGN.md` y `tokens.css`).
- Animar solo `transform`, `opacity`, `clip-path` y el trazo de SVG. Respetar `prefers-reduced-motion`: sin JS o con movimiento reducido, todo se ve completo y estático.
- Mantener objetivos táctiles de 44px o más y esquinas rectas.
- Antes de subir cambios de UI: build, tests, Lighthouse, la revisión de diseño `impeccable` y Playwright en 375, 768 y 1280 px, en los tres idiomas.
- Explicar git, GitHub, tests y CI en español simple cuando se habla con el dueño del repo.

### Qué no hacer

- **No** hacer push ni merge directo a `master`: se publica en producción.
- **No** renombrar el job `build` de `ci.yml`: la regla de `master` lo exige por nombre y, si cambia, no se puede integrar nada.
- **No** usar npm, pnpm ni yarn. Sus lockfiles están en `.gitignore`.
- **No** agregar Three.js ni otra librería 3D (`tests/tul-prototype-isolation.test.ts` lo controla).
- **No** usar guiones largos (—, –) en el copy, ni sombras, brillos o degradados CSS.
- **No** pintar superficies con colores de cinturón ni convertir los proyectos en una grilla de tarjetas iguales.
- **No** agregar `Co-Authored-By` ni firmas de IA en los commits.
- **No** depender en tests de archivos ignorados por git (`rules/`, `design/`): en el CI no existen.

## 6. Design system

| Qué | Dónde |
|-----|-------|
| Fuente canónica: tokens (colores, tipografía, espacios), componentes, motion y reglas | [`DESIGN.md`](DESIGN.md) |
| Tokens en código | `src/styles/tul/tokens.css` |
| Estilos base | `src/styles/tul/base.css` |
| Prototipos y mockups (solo locales, ignorados por git) | `design/` |
| Textos y storyboards | `docs/copywriting-*.md`, `docs/ink-storyboard.md` |
| Specs y planes de rondas de diseño | `docs/superpowers/` |

## 7. Memoria del repo (Engram)

- **Proyecto:** `portfolioweb-puccio2026`. No es el nombre de la carpeta: si se busca por el nombre de la carpeta, Engram responde `unknown_project`.
- **Para recuperar el contexto:** `mem_context` con `project: portfolioweb-puccio2026`. Después, `mem_search` para un tema y `mem_get_observation` para leer una entrada completa.
- **Temas útiles (`topic_key`):** `config/dev-pipeline`, `config/master-ruleset`.
- **Para guardar:** `mem_save` con el mismo `project` y un `topic_key` estable, para actualizar el tema en vez de duplicarlo.
- **Datos locales:** `.engram/` (ignorado por git). Las tareas de trabajos largos van en `odd/` (también ignorado).

## 8. Explorar el código (CodeGraph)

- **Índice:** `.codegraph/`, local en cada copia del repo (ignorado por git). No se copia entre clones ni worktrees.
- **Para explorar:** la herramienta MCP `codegraph_explore`, con una pregunta o nombres de símbolos. Devuelve el código, quién lo llama y qué afecta un cambio. Usarla antes de leer archivos sueltos.
- **CLI:** `codegraph status` para ver el estado. Antes de consultas por CLI, `codegraph sync -q .` para traer los últimos cambios.
- **Reconstruir el índice** (`codegraph index`) solo si está dañado o desactualizado de versión, y como decisión del dueño.
- **Actualizar la herramienta:** `npm i -g @colbymchenry/codegraph@latest`. Es una herramienta global y no del proyecto.

## 9. Lugares que no están en git

| Carpeta o archivo | Qué es |
|-------------------|--------|
| `rules/` | Reglas de contenido y tabla de graduaciones (un test la usa solo si existe) |
| `design/` | Prototipos y mockups |
| `content/`, `odd/` | Material de trabajo y tareas |
| `.claude/`, `.agents/`, `.atl/`, `.engram/`, `.codegraph/`, `.impeccable/` | Herramientas de agentes |
