# ルイスビル (el edificio de Luis) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar el sitio SvelteKit por el edificio interactivo de Luis en Next.js: un techo, seis pisos y quince cuartos con vida propia.

**Architecture:** El servidor entrega todo el contenido como HTML estático que se refresca cada hora, a partir de un solo archivo validado (`content/site.ts`). Cada cuarto es un componente de servidor completo y legible por sí mismo; su animación vive en un módulo `*.scene.ts` aparte, que se descarga cuando el cuarto se acerca a la pantalla. Un único motor de escenas decide cuándo se mueve cada cosa.

**Tech Stack:** Next.js 16.5 (App Router), React 19.3, TypeScript 6.0, Tailwind CSS 4.3, GSAP 3.15, Motion 15, Zod 4, Vitest 5, Playwright 1.66, Node 26, npm.

**Spec:** [docs/superpowers/specs/2026-12-29-bento-next-redesign-design.md](../specs/2026-12-29-bento-next-redesign-design.md)

**Referencia visual:** `.superpowers/brainstorm/8863-1798606063/content/building-v1.html`, abreviado **P**. `P:#cat` es el elemento con ese id. De ahí se toman trazos SVG, medidas y tiempos; no se copia su estructura de código. Está fuera de git, así que el trabajo se hace en este mismo checkout, no en un worktree. La vista previa al final de este documento muestra el resultado esperado.

## Global Constraints

- Node `26.x`, npm, `"type": "module"`. TypeScript `~6.0.3`: `typescript-eslint` exige `<6.1.0`.
- Rama `redesign/next-bento`. No se hace push, PR ni publicación sin que Luis lo pida.
- `site.url` es `https://linktree-mrluisfer.vercel.app` y aparece una sola vez en el código.
- LCP < 2.5 s, CLS < 0.1, INP < 200 ms. Lighthouse móvil ≥ 90 en Performance y ≥ 95 en Accesibilidad, Buenas prácticas y SEO. JavaScript inicial ≤ 220 KB comprimidos.
- WCAG 2.2 AA. Botones de 44 px; en móvil los del tablero pueden bajar a 38 px de ancho.
- Dos últimas versiones de Safari, Chrome, Firefox y Edge. Anchos de prueba: 390, 820 y 1440 px.
- Sin canvas. Se animan `transform`, `opacity` y `clip-path`. GSAP y Motion nunca animan el mismo elemento.
- Todo ciclo continuo se detiene fuera de pantalla, con la pestaña oculta y con el botón de pausa. Con `prefers-reduced-motion` el sitio arranca en pausa y sin entrada.
- Textos en inglés con voz cercana; la frase de Spotify en español con `lang="es"`. Todo texto japonés lleva `lang="ja"` y acompaña a uno en inglés.
- Links externos con `target="_blank" rel="noreferrer"`. El destino de cada cuarto es un link real y visible.
- Assets propios o con licencia libre, anotados en `CREDITS.md`.
- Mensajes de commit en inglés, terminados en `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
- Antes de cada commit pasan `npm run check`, `npm run lint` y `npm test`.

## Review Focus

1. **GitHub no responde, limita o contesta algo raro.** El cuarto muestra los valores guardados y el build no falla. La API de contribuciones también devuelve días futuros en cero: no deben verse como ventanas apagadas. → Task 3
2. **Almacenamiento del navegador bloqueado.** El sitio carga y los botones de noche y pausa funcionan, solo que no se recuerdan. → Task 5
3. **Pantalla de 320 px o zoom de 400 %.** Nada se corta ni aparece scroll horizontal, tampoco en el tablero. → Task 6
4. **Pantalla de 120 Hz, o pestaña que vuelve de segundo plano.** El balón va a la misma velocidad y no atraviesa la portería ni las paredes. → Task 9
5. **Teclado en el tren en movimiento.** Al enfocar un vagón, el tren se detiene y ese vagón queda a la vista. → Task 13

## Decisiones tomadas al planear

- **GSAP queda fuera de la carga inicial.** La entrada del letrero y el elevador se hacen con CSS; GSAP llega con la primera escena. Por eso no se usa `@gsap/react`, que el diseño mencionaba: `gsap.context()` limpia igual.
- **ESLint sin `eslint-config-next`.** Sus plugins aún no declaran soporte para ESLint 10 y dejan avisos al instalar. Se usan directo `@next/eslint-plugin-next`, `eslint-plugin-react-hooks` y `typescript-eslint`. Probado: instala limpio y con 0 vulnerabilidades.
- **Fuentes recortadas a los caracteres del sitio:** unos 65 KB en total. Con `next/font/google` cada fuente japonesa agrega más de cien reglas al CSS.
- **El video destacado no es de Luis** (es de Joma Tech), así que el cuarto se presenta como "On repeat" y da el crédito.

## Estructura de archivos

```
content/      schema.ts · site.ts · check.ts · github-fallback.json
scripts/      check-content.ts · subset-fonts.ts · og-image.ts
src/app/      layout.tsx · page.tsx · globals.css · api/profile/route.ts
              sitemap.ts · robots.ts · manifest.ts · icon.svg · opengraph-image.png
src/fonts/    index.ts · glyphs.txt · *.woff2
src/lib/      content.ts · github.ts · public-profile.ts · json-ld.ts · sky.ts · boot-script.ts · haptics.ts
src/motion/   preferences.ts · scene.ts · scenes.ts · SceneHost.tsx
src/building/ Roof · Guide · Floor · RoomFrame · Cabin · Panel · Footer (.tsx) · ride.ts
src/rooms/    registry.tsx · types.ts · <piso>/<Cuarto>.tsx · <piso>/<cuarto>.scene.ts
src/ui/       Go.tsx (botón píldora)
tests/unit/   *.test.ts        tests/e2e/   *.spec.ts
```

Las hojas de estilo de cada cuarto son CSS Modules junto a su componente. Tailwind se usa para layout y texto; `globals.css` guarda tokens y reglas compartidas.

---

### Task 1: Base de Next.js en lugar de SvelteKit

**Files:**

- Delete: `src/` completo, `vite.config.ts`, `static/robots.txt`
- Move: `static/profile.webp` y `static/images/` → `public/`
- Create: `next.config.ts`, `postcss.config.mjs`, `vercel.json`, `vitest.config.ts`, `playwright.config.ts`, `src/app/{layout.tsx,page.tsx,globals.css}`, `src/fonts/index.ts`, `scripts/subset-fonts.ts`
- Modify: `package.json`, `tsconfig.json`, `eslint.config.js`, `prettier.config.js`, `.prettierignore`, `.gitignore`, `.claude/launch.json` (puerto 3000), `.mcp.json`, `.cursor/mcp.json`, `.vscode/*.json` (sin Svelte)
- Test: `tests/e2e/smoke.spec.ts`, `tests/unit/fonts.test.ts`

**Interfaces:**

- Produces: alias `@/*` → `src/*` y `@content/*` → `content/*`. Variables CSS `--font-big` (Dela Gothic One), `--font-body` (Zen Kaku Gothic New 700 y 900), `--font-led` (DotGothic16). Tokens `--ink --cream --coral --grape --mustard --teal --pink --lime --spring --gap`, y por cielo `--sky1 --sky2 --page --wall --txt --shaft --far --near` según `html[data-sky='day'|'night']`. Scripts `dev`, `build`, `start`, `check`, `lint`, `format`, `test`, `test:e2e`, `fonts`.

- [ ] **Step 1: Leer los datos actuales antes de borrar.** `src/lib/data/`, `src/lib/seo.ts` y `src/lib/config.ts` se usan en las Tasks 2 y 4; después quedan disponibles con `git show 2990c65:<ruta>`.

- [ ] **Step 2: Reemplazar dependencias.**

  Producción: `next@16.5.3 react@19.3.1 react-dom@19.3.1 gsap@3.15.1 motion@15.0.3 zod@4.6.7`. Desarrollo: `@axe-core/playwright @playwright/test @next/eslint-plugin-next@16.5.3 eslint-plugin-react-hooks typescript-eslint @eslint/js eslint eslint-config-prettier globals prettier prettier-plugin-tailwindcss @tailwindcss/postcss tailwindcss typescript@~6.0.3 @types/node @types/react @types/react-dom vite vitest`. Se quitan `imports` de `package.json` y todo lo de Svelte.

  Run: `npm install && npm audit`
  Expected: sin `ERESOLVE`, `found 0 vulnerabilities`

- [ ] **Step 3: Configurar.** `check` es `next typegen && tsc --noEmit`; `build` es `next build` (la Task 2 le antepone la validación). `tsconfig.json` con `strict`, `noUncheckedIndexedAccess`, `allowImportingTsExtensions` y `noEmit`. `vercel.json` es `{ "framework": "nextjs" }`. Playwright compila y sirve en el puerto 3100, con los proyectos `phone` (Chromium 390×844, táctil), `tablet` (Chromium 820×1180), `desktop` (Chromium 1440×900), `safari` (WebKit 390×844) y `firefox` (Firefox 1440×900). Los navegadores se instalan con `npx playwright install chromium webkit firefox`. `tests/e2e/open.ts` exporta `open(page, path = '/')`: carga la página y espera a que no haya red pendiente, para que React ya responda antes de tocar algo.

- [ ] **Step 4: Escribir las pruebas que fallan.**

  ```ts
  // tests/unit/fonts.test.ts — evita que un kanji nuevo salga con otra fuente
  test('every character used in the site is in the subset fonts', () => {
  	const missing = [...charactersIn('content', 'src')].filter((c) => !glyphs.includes(c));
  	expect(missing, 'run npm run fonts').toEqual([]);
  });
  ```

  ```ts
  // tests/e2e/smoke.spec.ts
  test('serves the page with the name as its only h1', async ({ page }) => {
  	await page.goto('/');
  	await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Luis Alvarez');
  });
  ```

  Run: `npm test && npm run test:e2e -- --project=desktop`
  Expected: FAIL

- [ ] **Step 5: Implementar `scripts/subset-fonts.ts`.** Exporta `charactersIn(...dirs: string[]): Set<string>`: ASCII imprimible, `áéíóúñüÁÉÍÓÚÑ¿¡` y todo carácter no ASCII de los `.ts`, `.tsx` y `.json` de esas carpetas. Pide cada familia a `https://fonts.googleapis.com/css2?family=<familia>&text=<caracteres>` con un user agent de Chrome, descarga el único `woff2` que devuelve y escribe `src/fonts/*.woff2` y `glyphs.txt`. `src/fonts/index.ts` los declara con `next/font/local`.

- [ ] **Step 6: Layout, tokens y página mínima** con el `h1`. Los valores de los tokens salen de `P` líneas 13 a 19.

- [ ] **Step 7: Verificar y guardar.**

  Run: `npm run fonts && npm run check && npm run lint && npm test && npm run build && npm run test:e2e`
  Expected: todo pasa

  ```bash
  git add -A && git commit -m "Replace SvelteKit with a Next.js base"
  ```

---

### Task 2: Contenido en un solo archivo validado

**Files:**

- Create: `content/schema.ts`, `content/site.ts`, `content/check.ts`, `scripts/check-content.ts`, `src/lib/content.ts`
- Modify: `package.json` (`build`: `node scripts/check-content.ts && next build`)
- Test: `tests/unit/content.test.ts`

**Interfaces:**

- Produces, desde `content/schema.ts`:

  ```ts
  export const ROOM_IDS = [
  	'desk',
  	'github',
  	'portfolio',
  	'figma',
  	'leetcode',
  	'la-reta',
  	'twitch',
  	'video',
  	'coffee',
  	'ship',
  	'card',
  	'vending',
  	'stage',
  	'photos',
  	'train'
  ] as const;
  export type RoomId = (typeof ROOM_IDS)[number];
  export type FloorId = 'f4' | 'f3' | 'f2' | 'f1' | 'b1' | 'b2';
  export type Link = {
  	id: string;
  	label: string;
  	handle: string;
  	url: string;
  	count?: string;
  	color: string;
  };
  export type Project = {
  	id: string;
  	name: string;
  	short: string;
  	url: string;
  	summary: string;
  	image: string;
  	color: string;
  	tech?: string[];
  	year?: number;
  	longDescription?: string;
  };
  export type Floor = { id: FloorId; sign: string; name: string; jp: string; rooms: RoomId[] };
  export type Site = z.infer<typeof siteSchema>;
  // url, name, role, greeting, description, country, location, email, websiteUrl, repositoryUrl, quote,
  // portrait {src, alt}, knowsAbout[], links[], projects[], photos {src, alt}[],
  // music {title, line, url, count, cover}, video {id, title, author}, githubUser, floors[]
  ```

- Produces: `checkContent(input: unknown, publicDir: string): string[]` (lista de problemas, vacía si todo está bien) en `content/check.ts`, y `content: Site` en `src/lib/content.ts`. Solo los componentes de servidor importan `content`; los de cliente reciben props.

- [ ] **Step 1: Escribir las pruebas que fallan.**

  ```ts
  test('the published content is valid', () => {
  	expect(checkContent(site, 'public')).toEqual([]);
  });
  test('names the field when something is missing', () => {
  	const broken = structuredClone(site);
  	delete (broken.projects[0] as Partial<Project>).url;
  	expect(checkContent(broken, 'public')[0]).toMatch(/projects\.0\.url/);
  });
  test('names the image that does not exist', () => {
  	const broken = structuredClone(site);
  	broken.projects[0]!.image = '/images/projects/nope.webp';
  	expect(checkContent(broken, 'public')).toEqual([
  		'projects.0.image: public/images/projects/nope.webp not found'
  	]);
  });
  test('rejects a tenth can, a repeated room and a missing required link', () => {
  	expect(
  		checkContent({ ...site, projects: Array(10).fill(site.projects[0]) }, 'public')
  	).not.toEqual([]);
  	expect(
  		checkContent({ ...site, floors: [site.floors[0], site.floors[0]] }, 'public')
  	).not.toEqual([]);
  	expect(checkContent({ ...site, links: [] }, 'public')).not.toEqual([]);
  });
  ```

  Run: `npm test` — Expected: FAIL, `content/check` no existe

- [ ] **Step 2: Implementar esquema y `checkContent`.** Reglas además de los tipos: de 1 a 9 proyectos, `short` de hasta 9 caracteres, ids únicos, cada cuarto en un solo piso, links obligatorios `instagram x github linkedin spotify twitch figma leetcode` y proyectos obligatorios `nvim` y `la-reta`, porque hay cuartos que dependen de ellos. Las imágenes se revisan en el script y no al servir: en Vercel `public/` no está dentro de la función.

- [ ] **Step 3: Escribir `content/site.ts`.** Links y colores de `P:T`; proyectos, colores y resúmenes de `P:P`, con nombre completo en `name` y el de la lata en `short`. Datos restantes de `src/lib/data/` y `config.ts` (Task 1, Step 1). `url`: `https://linktree-mrluisfer.vercel.app`. Saludo: `Hi, I'm Luis. I build for the web from Mexico, and this building is my corner of it. Take the elevator.` Video: `rR4n-0KYeKQ`, "how we write/review code in big tech companies", Joma Tech. Pisos, nombres y orden de cuartos: tabla 5.2 del diseño.

- [ ] **Step 4: Verificar y guardar.** El script imprime cada problema en una línea y termina con código 1.

  Run: `npm test && npm run build` — Expected: PASS

  ```bash
  git add -A && git commit -m "Add validated site content"
  ```

---

### Task 3: Datos de GitHub y API pública

**Files:**

- Create: `src/lib/github.ts`, `src/lib/public-profile.ts`, `src/app/api/profile/route.ts`, `content/github-fallback.json`
- Test: `tests/unit/github.test.ts`, `tests/unit/public-profile.test.ts`, `tests/e2e/api.spec.ts`

**Interfaces:**

- Consumes: `content: Site`.
- Produces:

  ```ts
  export type GithubDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
  export type GithubStats = { followers: number; stars: number; days: GithubDay[] }; // siempre 135 días
  export function getGithubStats(
  	user: string,
  	repositoryUrl: string,
  	now?: Date
  ): Promise<GithubStats>;
  export type PublicProfile = {
  	version: 1;
  	profile: Pick<
  		Site,
  		'name' | 'role' | 'description' | 'location' | 'email' | 'websiteUrl' | 'quote'
  	> & {
  		portrait: { url: string; alt: string };
  	};
  	links: Link[];
  	projects: Project[];
  	music: Site['music'];
  	video: Site['video'];
  	github: { followers: number; stars: number };
  };
  export function toPublicProfile(site: Site, github: GithubStats): PublicProfile;
  ```

- [ ] **Step 1: Escribir las pruebas que fallan** con `fetch` simulado. `mockGithub` responde según la URL, con `mode` aplicado a las tres fuentes; `yearOfDays({ until })` genera 368 días hasta esa fecha.

  ```ts
  test('uses live numbers when GitHub answers', async () => {
  	mockGithub({ followers: 90, stars: 13, days: yearOfDays() });
  	const stats = await getGithubStats('mrluisfer', repo, new Date('2026-12-29T18:00:00Z'));
  	expect(stats).toMatchObject({ followers: 90, stars: 13 });
  	expect(stats.days).toHaveLength(135);
  });
  test('drops days that have not happened yet', async () => {
  	mockGithub({ days: yearOfDays({ until: '2026-12-31' }) });
  	const stats = await getGithubStats('mrluisfer', repo, new Date('2026-12-29T18:00:00Z'));
  	expect(stats.days.at(-1)!.date).toBe('2026-12-29');
  });
  test.each(['rejects', '403', 'empty body', 'wrong shape'])(
  	'falls back when GitHub %s',
  	async (mode) => {
  		mockGithub({ mode });
  		expect(await getGithubStats('mrluisfer', repo)).toEqual(fallback);
  	}
  );
  test('one failing source does not discard the others', async () => {
  	mockGithub({ followers: 90, contributions: 'rejects' });
  	expect(await getGithubStats('mrluisfer', repo)).toMatchObject({
  		followers: 90,
  		days: fallback.days
  	});
  });
  ```

  ```ts
  // public-profile.test.ts
  test('uses absolute image URLs and says nothing about the building', () => {
  	const json = toPublicProfile(site, fallback);
  	expect(json.version).toBe(1);
  	expect(json.projects.every((p) => p.image.startsWith(site.url))).toBe(true);
  	expect(json.links.map((l) => l.id)).toEqual(site.links.map((l) => l.id));
  	expect(JSON.stringify(json)).not.toMatch(/floors|rooms/);
  });
  ```

  ```ts
  // api.spec.ts
  test('GET /api/profile is open and cached', async ({ request }) => {
  	const res = await request.get('/api/profile');
  	expect(res.headers()['access-control-allow-origin']).toBe('*');
  	expect(res.headers()['cache-control']).toContain('s-maxage=3600');
  	expect((await res.json()).profile.name).toBe('Luis Alvarez');
  });
  ```

  Run: `npm test` — Expected: FAIL

- [ ] **Step 2: Crear `content/github-fallback.json`** con la respuesta real de hoy: 87 seguidores, 12 estrellas y los últimos 135 días de `https://github-contributions-api.jogruber.de/v4/mrluisfer?y=last` hasta la fecha actual.

- [ ] **Step 3: Implementar `getGithubStats`.** Tres peticiones independientes: `api.github.com/users/{user}`, `api.github.com/repos/{slug}` y la de contribuciones. Cada una con `next: { revalidate: 3600 }`, `AbortSignal.timeout(4000)` y validación con Zod; cada una cae a su propio valor guardado. Se descartan los días posteriores a la fecha UTC de `now` y se toman los últimos 135. `GITHUB_TOKEN`, si existe, solo se envía a `api.github.com`.

- [ ] **Step 4: Implementar `toPublicProfile` y la ruta**, con `export const revalidate = 3600`.

- [ ] **Step 5: Verificar y guardar.**

  Run: `npm test && npm run test:e2e -- api --project=desktop` — Expected: PASS

  ```bash
  git add -A && git commit -m "Add cached GitHub stats and the public profile API"
  ```

---

### Task 4: SEO

**Files:**

- Create: `src/lib/json-ld.ts`, `src/app/{sitemap.ts,robots.ts,manifest.ts,icon.svg}`
- Modify: `src/app/layout.tsx`, `src/app/page.tsx`
- Test: `tests/e2e/seo.spec.ts`

**Interfaces:**

- Consumes: `content: Site`.
- Produces: `buildJsonLd(site: Site): object`, un `@graph` con `WebSite`, `ProfilePage`, `Person` y un `CreativeWork` por proyecto. Conserva la forma de `git show 2990c65:src/lib/seo.ts`; `sameAs` son todas las URLs de `links` más `websiteUrl`.

- [ ] **Step 1: Escribir la prueba que falla.**

  ```ts
  const url = 'https://linktree-mrluisfer.vercel.app';
  test('every address points to the official site', async ({ page, request }) => {
  	await page.goto('/');
  	await expect(page).toHaveTitle('Luis Alvarez — Full Stack Developer');
  	await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
  		'href',
  		new RegExp(`^${url}/?$`)
  	);
  	expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>${url}`);
  	expect(await (await request.get('/robots.txt')).text()).toContain(`${url}/sitemap.xml`);
  	expect(await page.content()).not.toContain('bento-mrluisfer');
  });
  test('structured data describes Luis and his projects', async ({ page }) => {
  	await page.goto('/');
  	const graph = JSON.parse(
  		(await page.locator('script[type="application/ld+json"]').textContent())!
  	)['@graph'];
  	expect(graph.find((n) => n['@type'] === 'Person').sameAs).toContain(
  		'https://github.com/mrluisfer'
  	);
  	expect(graph.filter((n) => n['@type'] === 'CreativeWork')).toHaveLength(6);
  });
  ```

  Run: `npm run test:e2e -- seo --project=desktop` — Expected: FAIL

- [ ] **Step 2: Implementar.** Metadata con `metadataBase`, Open Graph `profile`, X card `summary_large_image` y creador `@_mrluisfer`. El JSON-LD escapa `<` como `\u003c`. Ícono: el tablero coral con la "L" del letrero. Colores del manifest: `#120c2e` de fondo y `#ff5c39` de tema. `page.tsx` exporta `revalidate = 3600`.

- [ ] **Step 3: Verificar y guardar.** Mismo comando, Expected: PASS

  ```bash
  git add -A && git commit -m "Add SEO derived from the site content"
  ```

---

### Task 5: Cielo, pausa y vibración

**Files:**

- Create: `src/lib/{sky.ts,boot-script.ts,haptics.ts}`, `src/motion/preferences.ts`
- Modify: `src/app/layout.tsx` (script antes de pintar, `suppressHydrationWarning` en `<html>`)
- Test: `tests/unit/sky.test.ts`, `tests/e2e/preferences.spec.ts`

**Interfaces:**

- Produces:

  ```ts
  export type Sky = 'day' | 'night';
  export function skyAt(date: Date): Sky; // noche de 19:00 a 5:59 en America/Mexico_City
  export const BOOT_SCRIPT: string; // fija data-sky y data-motion en <html>
  export function buzz(pattern: number | number[]): void; // solo tras un toque del usuario
  // preferences.ts, con useSyncExternalStore
  export function useSky(): [Sky, (next: Sky) => void]; // localStorage 'linktry-sky'
  export function useMotion(): ['running' | 'paused', (next: 'running' | 'paused') => void]; // 'linktry-motion'
  export function onMotionChange(fn: () => void): () => void; // para las escenas
  ```

- [ ] **Step 1: Escribir las pruebas que fallan.** Las de interfaz usan dos botones provisionales en `page.tsx`, "Switch day and night" y "Pause motion", que la Task 6 mueve al tablero.

  ```ts
  test.each([
  	['2026-12-29T18:00:00Z', 'day'], // 12:00 en México
  	['2026-12-30T00:59:00Z', 'day'], // 18:59
  	['2026-12-30T01:00:00Z', 'night'], // 19:00
  	['2026-12-29T11:59:00Z', 'night'], // 5:59
  	['2026-12-29T12:00:00Z', 'day'] // 6:00
  ])('%s is %s', (iso, sky) => expect(skyAt(new Date(iso))).toBe(sky));
  ```

  ```ts
  test('follows the clock in Mexico, then remembers the choice', async ({ page }) => {
  	await page.clock.setFixedTime('2026-12-30T03:00:00Z');
  	await open(page);
  	await expect(page.locator('html')).toHaveAttribute('data-sky', 'night');
  	await page.getByRole('button', { name: 'Switch day and night' }).click();
  	await page.reload();
  	await expect(page.locator('html')).toHaveAttribute('data-sky', 'day');
  });
  test('starts paused with reduced motion', async ({ page }) => {
  	await page.emulateMedia({ reducedMotion: 'reduce' });
  	await open(page);
  	await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  });
  test('works with storage blocked', async ({ page }) => {
  	const errors: Error[] = [];
  	page.on('pageerror', (e) => errors.push(e));
  	await page.addInitScript(() =>
  		Object.defineProperty(window, 'localStorage', {
  			get() {
  				throw new DOMException('blocked', 'SecurityError');
  			}
  		})
  	);
  	await open(page);
  	await page.getByRole('button', { name: 'Pause motion' }).click();
  	await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  	expect(errors).toEqual([]);
  });
  ```

  Run: `npm test && npm run test:e2e -- preferences --project=desktop` — Expected: FAIL

- [ ] **Step 2: Implementar.** `BOOT_SCRIPT` es una cadena autónoma con `try/catch`: lee la elección guardada y, si no hay, calcula hora de México y `prefers-reduced-motion`. En el servidor, `data-sky="day"` y `data-motion="running"`. `buzz` revisa `navigator.userActivation?.hasBeenActive` y `navigator.vibrate`; donde no existen no hace nada.

- [ ] **Step 3: Verificar y guardar.** Mismo comando, Expected: PASS

  ```bash
  git add -A && git commit -m "Add sky, motion preference and haptics"
  ```

---

### Task 6: El edificio: techo, pisos, elevador y tablero

**Files:**

- Create: `src/building/{Roof,Guide,Floor,RoomFrame,Cabin,Panel,Footer}.tsx`, `src/building/ride.ts`, `src/rooms/{types.ts,registry.tsx}`, `src/ui/Go.tsx`
- Modify: `src/app/page.tsx`, `src/app/globals.css`
- Test: `tests/unit/ride.test.ts`, `tests/e2e/building.spec.ts`

**Interfaces:**

- Consumes: `content`, `getGithubStats`, `useSky`, `useMotion`, `buzz`.
- Produces:

  ```ts
  // rooms/types.ts
  export type RoomSize = { s: number; m: 3 | 6; h: number; hm: number; rows?: 2 }; // columnas y altos, escritorio y móvil
  export type RoomProps = { site: Site; github: GithubStats };
  export type RoomDef = {
  	size: RoomSize;
  	bg: string;
  	fg: string;
  	Room: (p: RoomProps) => React.ReactNode;
  };
  // rooms/registry.tsx
  export const rooms: Record<RoomId, RoomDef>;
  // building/ride.ts
  export type Stop = 'rf' | FloorId;
  export function currentStop(tops: number[], viewport: number, atBottom: boolean): number; // índice
  export function useRide(): { stop: Stop; moving: boolean; direction: 'up' | 'down' | null };
  // ui/Go.tsx
  export function Go(p: {
  	href: string;
  	children: React.ReactNode;
  	tone?: 'ink' | 'cream' | 'mustard' | 'spotify';
  }): React.ReactNode;
  ```

  `RoomFrame` pinta `<article data-room={id}>` y es quien aplica `RoomSize`.

- [ ] **Step 1: Escribir las pruebas que fallan.**

  ```ts
  test('picks the last floor above the middle of the screen', () => {
  	expect(currentStop([0, 800, 1500], 900, false)).toBe(0);
  	expect(currentStop([-700, 100, 800], 900, false)).toBe(1);
  });
  test('reaches the last floor at the end of the page even if it is short', () => {
  	expect(currentStop([-3000, -400, 700], 1180, true)).toBe(2);
  });
  ```

  ```ts
  test('the floor guide and the panel reach every floor', async ({ page }) => {
  	await open(page);
  	for (const id of ['f4', 'f3', 'f2', 'f1', 'b1', 'b2']) {
  		await page.locator(`nav[aria-label="Elevator"] a[href="#${id}"]`).click();
  		await expect(page.locator(`nav[aria-label="Elevator"] a[href="#${id}"]`)).toHaveAttribute(
  			'aria-current',
  			'true'
  		);
  	}
  	await expect(page.locator('nav[aria-label="Floor guide"] a')).toHaveCount(6);
  });
  test('every room is on the page with a working destination', async ({ page }) => {
  	await open(page);
  	await expect(page.locator('[data-room]')).toHaveCount(15);
  	for (const link of site.links)
  		await expect(page.locator(`a[href="${link.url}"]`).first()).toBeAttached();
  	for (const p of site.projects)
  		await expect(page.locator(`a[href="${p.url}"]`).first()).toBeAttached();
  	await expect(page.locator('a[href="mailto:mrluisfeer@gmail.com"]')).toBeVisible();
  });
  test('nothing overflows at 320 px', async ({ page }) => {
  	await page.setViewportSize({ width: 320, height: 640 });
  	await open(page);
  	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
  		320
  	);
  	const panel = await page.locator('nav[aria-label="Elevator"]').boundingBox();
  	expect(panel!.x).toBeGreaterThanOrEqual(0);
  	expect(panel!.x + panel!.width).toBeLessThanOrEqual(320);
  });
  test('the cabin closes its doors while moving', async ({ page }, info) => {
  	test.skip(info.project.name !== 'desktop');
  	await open(page);
  	await page.mouse.wheel(0, 900);
  	await expect(page.locator('[data-cabin]')).toHaveAttribute('data-doors', 'closed');
  	await expect(page.locator('[data-cabin]')).toHaveAttribute('data-doors', 'open');
  });
  ```

  Run: `npm test && npm run test:e2e -- building` — Expected: FAIL

- [ ] **Step 2: Techo y guía.** Medidas de `P:.roof`, `.sign`, `.ltr` y `.guide`. El `h1` lleva `aria-label` y las letras `aria-hidden`. La caída de las letras es CSS: `transform` con rebote `linear()`, 1.15 s y 60 ms entre letras, desde el primer pintado. La guía nunca se anima. El retrato usa `next/image` con `loading="eager"`.

- [ ] **Step 3: Pisos y cuartos.** Cuadrícula de 6 columnas en móvil y 12 desde 780 px. En esta etapa todos los cuartos usan un `PlainRoom` provisional (título, texto y `Go` a su destino), con sus colores y medidas definitivas:

  | Cuarto                | s · h    | m · hm  | Fondo / texto       |
  | --------------------- | -------- | ------- | ------------------- |
  | desk                  | 7 · 380  | 6 · 390 | `grape` / `cream`   |
  | github                | 5 · 380  | 6 · 340 | `#1a1244` / `cream` |
  | portfolio             | 6 · 230  | 6 · 210 | `cream` / `ink`     |
  | figma                 | 3 · 230  | 3 · 210 | `#1b796e` / `cream` |
  | leetcode              | 3 · 230  | 3 · 210 | `mustard` / `ink`   |
  | la-reta (2 renglones) | 8 · 480  | 6 · 400 | `#2fb56e` / `ink`   |
  | twitch                | 4 · 234  | 6 · 300 | `pink` / `ink`      |
  | video                 | 4 · 234  | 6 · 230 | `ink` / `cream`     |
  | coffee                | 5 · 380  | 6 · 370 | `#6e53e5` / `cream` |
  | ship                  | 4 · 380  | 6 · 320 | `#ff7a45` / `ink`   |
  | card                  | 3 · 380  | 6 · 270 | `mustard` / `ink`   |
  | vending               | 5 · 540  | 6 · 500 | `#bfe9ff` / `ink`   |
  | (proyecto elegido)    | 7 · 540  | 6 · 420 | `cream` / `ink`     |
  | stage                 | 7 · 460  | 6 · 420 | `#1a1030` / `cream` |
  | photos                | 5 · 460  | 6 · 430 | `pink` / `ink`      |
  | train                 | 12 · 350 | 6 · 340 | `#3a2f5c` / `cream` |

  `vending` ocupa el renglón completo, `{ s: 12, m: 6, h: 540, hm: 930 }`, y reparte por dentro la máquina y el proyecto elegido con esas medidas.

  Los fondos de `figma` y `coffee` son un tono más oscuros que en P para llegar a 4.5:1 con el crema. El foco visible es un anillo doble, `cream` por dentro e `ink` por fuera, porque el coral sobre la pared de día se queda en 2.95:1.

- [ ] **Step 4: Elevador.** `ride.ts` escucha el scroll de forma pasiva y agrupa lecturas en un `requestAnimationFrame`; "detenido" es 220 ms sin scroll. La cabina (`P:#cab`) se muestra desde 780 px y es decorativa: retrato, puertas de vidrio y letrero LED con el piso y `▲` o `▼`. El tablero trae R, 4, 3, 2, 1, B1, B2, día/noche y pausa: botones de 44 px, 38 px hasta 480 px, y `flex: 1 1 0` por debajo de 360 px (unos 33 px; el mínimo AA es 24). Fondo de vidrio con 66 % de `--wall`; sin `backdrop-filter`, 94 %. `scroll-behavior: smooth` solo con movimiento activo.

- [ ] **Step 5: Verificar en los cinco navegadores y guardar.**

  Run: `npm test && npm run test:e2e` — Expected: PASS

  ```bash
  git add -A && git commit -m "Add the building, its floors and the elevator"
  ```

---

### Task 7: Motor de escenas y letrero

**Files:**

- Create: `src/motion/{scene.ts,scenes.ts,SceneHost.tsx}`, `src/building/sign.scene.ts`
- Modify: `src/building/Roof.tsx`, `src/app/globals.css`
- Test: `tests/e2e/motion.spec.ts`

**Interfaces:**

- Consumes: `onMotionChange`, `buzz`.
- Produces:

  ```ts
  export interface SceneContext {
  	gsap: typeof gsap;
  	reduced: boolean; // prefers-reduced-motion
  	loop(animation: gsap.core.Animation): void; // avanza solo si la escena está activa
  	onFrame(fn: (dt: number) => void): void; // dt en cuadros de 1/60 s, máximo 3; misma regla que loop
  }
  export type Scene = (root: HTMLElement, ctx: SceneContext) => void | (() => void);
  export const scenes: Record<string, () => Promise<{ default: Scene }>>; // scenes.ts
  export function SceneHost(p: {
  	scene: keyof typeof scenes;
  	className?: string;
  	children: React.ReactNode;
  }): React.ReactNode;
  ```

  Una escena está activa cuando se ve, la pestaña está visible y `data-motion` es `running`. `SceneHost` lo publica como `data-active` en su elemento. Los ciclos CSS usan la clase `loop`, que solo corre dentro de `[data-active]`.

- [ ] **Step 1: Escribir las pruebas que fallan** sobre el avión del techo (`P:.plane`, clase `loop`).

  ```ts
  const state = (page) =>
  	page.locator('[data-plane]').evaluate((el) => getComputedStyle(el).animationPlayState);
  test('loops run only while visible and not paused', async ({ page }) => {
  	await open(page);
  	await expect.poll(() => state(page)).toBe('running');
  	await page.getByRole('button', { name: 'Pause motion' }).click();
  	await expect.poll(() => state(page)).toBe('paused');
  	await page.getByRole('button', { name: 'Resume motion' }).click();
  	await page.locator('#b1').scrollIntoViewIfNeeded();
  	await expect.poll(() => state(page)).toBe('paused');
  });
  test('GSAP is not part of the first load', async ({ request }) => {
  	const html = await (await request.get('/')).text();
  	for (const [, src] of html.matchAll(/<script[^>]+src="([^"]+)"/g))
  		expect(await (await request.get(src!)).text()).not.toContain('_gsap');
  });
  ```

  Run: `npm run test:e2e -- motion --project=desktop` — Expected: FAIL

- [ ] **Step 2: Implementar.** Un solo `IntersectionObserver` con `rootMargin: '100% 0px'` descarga la escena, y otro sin margen marca `data-active`. La escena se monta dentro de `gsap.context(…, root)` y se revierte al desmontar. Si la descarga falla, el cuarto se queda en su versión estática, sin error visible.

- [ ] **Step 3: Escena del letrero.** Al tocar una letra: `buzz(8)`, sube 46 px girando 360° en 0.42 s y cae con rebote en 0.6 s. Con `reduced` solo cambia de color un instante.

- [ ] **Step 4: Verificar y guardar.** Run: `npm run test:e2e -- motion` — Expected: PASS

  ```bash
  git add -A && git commit -m "Add the scene engine and the rooftop sign"
  ```

---

### Task 8: 4F Studio

**Files:**

- Create: `src/rooms/studio/{Desk,GithubTower,Portfolio,Figma,Leetcode}.tsx`, `src/rooms/studio/{desk,leetcode}.scene.ts`
- Modify: `src/rooms/registry.tsx`, `src/motion/scenes.ts`
- Test: `tests/e2e/studio.spec.ts`

**Interfaces:**

- Consumes: `RoomDef`, `RoomProps`, `SceneHost`, `Scene`, `Go`, `GithubStats`.

- [ ] **Step 1: Escribir las pruebas que fallan.**

  ```ts
  test('the cat answers to touch and keyboard', async ({ page }) => {
  	await open(page, '/#f4');
  	const cat = page.getByRole('button', { name: 'Pet the cat' });
  	await cat.click();
  	await expect(page.getByText('ニャー')).toBeVisible();
  	await expect(page.getByText('ニャー')).toBeHidden();
  	await cat.press('Enter');
  	await expect(page.getByText('ニャー')).toBeVisible();
  });
  test('one window per day, described in words', async ({ page }) => {
  	await open(page, '/#f4');
  	await expect(page.locator('[data-room=github] [data-level]')).toHaveCount(135);
  	await expect(page.locator('[data-room=github]')).toContainText(/\d+ neighbors follow along/);
  });
  ```

  Run: `npm run test:e2e -- studio --project=desktop` — Expected: FAIL

- [ ] **Step 2: Construir los cinco cuartos** con el arte de `P:#f4`.
  - **Desk:** en el HTML, la terminal ya muestra `~ ❯ git push origin main` y `✓ shipped`. La escena escribe las tres líneas de `P:say` a 62 ms por letra. El ✓ va como SVG, porque DotGothic16 no lo tiene. El gato es un `<button>`; el maullido dura 1.1 s, con `buzz([6, 40, 6])`. Link: `nvim`.
  - **GithubTower:** 15 columnas y colores de `P:.tower`. Los niveles 3 y 4 comparten el más brillante. Una de cada siete ventanas parpadea con CSS. Texto: `Every lit window is a day I pushed code. {followers} neighbors follow along.`
  - **Portfolio:** persianas al 62 %, que se abren al pasar el cursor o enfocar; en táctil, al quedar centradas. Solo CSS y `IntersectionObserver`. La etiqueta "Portfolio" lleva fondo `ink` al 82 %, para leerse sobre las persianas claras.
  - **Figma:** ciclo CSS de 7 s. El marco se anima con `transform`, no con `width` y `height` como en P.
  - **Leetcode:** barras con `scaleY`. Desordenar 0.5 s, ordenar 0.45 s con 160 ms entre barras, pausa de 1.2 s.

- [ ] **Step 3: Comparar con la vista previa** a 390, 820 y 1440 px, de día y de noche, y guardar.

  Run: `npm run test:e2e -- studio building` — Expected: PASS

  ```bash
  git add -A && git commit -m "Add the Studio floor"
  ```

---

### Task 9: 3F Arcade

**Files:**

- Create: `src/rooms/arcade/{LaReta,Twitch,Video}.tsx`, `src/rooms/arcade/la-reta.scene.ts`, `src/rooms/arcade/ball-physics.ts`
- Modify: `src/rooms/registry.tsx`, `src/motion/scenes.ts`
- Test: `tests/unit/ball-physics.test.ts`, `tests/e2e/arcade.spec.ts`

**Interfaces:**

- Consumes: `SceneContext.onFrame`.
- Produces:

  ```ts
  export type Ball = { x: number; y: number; vx: number; vy: number }; // px y px por cuadro de 1/60 s
  export type Field = { w: number; h: number; size: number }; // size: diámetro del balón
  export type Outcome = 'play' | 'save' | 'goal';
  export const MAX_SPEED = 26;
  export function step(
  	ball: Ball,
  	keeperY: number,
  	field: Field,
  	dt: number
  ): { ball: Ball; outcome: Outcome };
  export function resolve(ball: Ball, keeperY: number, field: Field): Outcome; // para movimiento reducido
  ```

- [ ] **Step 1: Escribir las pruebas que fallan.** Cancha de 800×480, balón de 58. `run(ball, dt, n)` aplica `step` n veces con el portero lejos y devuelve el balón; `play(ball, keeperY)` avanza hasta que el resultado deja de ser `play`.

  ```ts
  const shot = { x: 240, y: 190, vx: 17, vy: 0 };
  test('scores when the keeper is away and is saved when he is there', () => {
  	expect(play(shot, 330)).toBe('goal');
  	expect(play(shot, 219)).toBe('save');
  });
  test('travels the same distance at 60 and 120 Hz', () => {
  	expect(Math.abs(run(shot, 1, 20).x - run(shot, 0.5, 40).x)).toBeLessThan(3);
  });
  test('never leaves the field, even at full speed with long frames', () => {
  	let ball: Ball = { x: 700, y: 10, vx: 26, vy: -26 };
  	for (let i = 0; i < 300; i++) {
  		ball = step(ball, 219, field, 3).ball;
  		expect(ball.x).toBeGreaterThanOrEqual(0);
  		expect(ball.x + 58).toBeLessThanOrEqual(800);
  		expect(ball.y).toBeGreaterThanOrEqual(0);
  		expect(ball.y + 58).toBeLessThanOrEqual(480);
  	}
  });
  ```

  ```ts
  test('a tap kicks the ball and the counter goes up', async ({ page }) => {
  	await open(page, '/#f3');
  	await expect(async () => {
  		await page.getByRole('button', { name: 'Kick the ball' }).click();
  		await expect(page.getByTestId('goals')).not.toHaveText('0', { timeout: 1500 });
  	}).toPass({ timeout: 40_000 });
  });
  test('the video loads only on request', async ({ page }) => {
  	await open(page, '/#f3');
  	await expect(page.locator('iframe')).toHaveCount(0);
  	await page.getByRole('link', { name: /Play/ }).click();
  	await expect(page.locator('iframe')).toHaveAttribute(
  		'src',
  		/youtube-nocookie\.com\/embed\/rR4n-0KYeKQ/
  	);
  });
  ```

  Run: `npm test && npm run test:e2e -- arcade --project=desktop` — Expected: FAIL

- [ ] **Step 2: Implementar `step`.** Fricción `0.985 ** dt`; rebote en paredes con 0.8 de la velocidad. Portería: borde derecho, de 24 % a 66 % del alto; es gol cuando `x > w - 62` dentro de ese rango, y fuera rebota con 0.7. Portero: cubre 50 px a cada lado de su centro a partir de `x + size > w - 88`, y devuelve con 0.85. Un `dt` mayor que 1 se divide en pasos de hasta 1.

- [ ] **Step 3: La Reta.** Arrastrar y soltar lanza con la velocidad del gesto (tope `MAX_SPEED`); un toque, clic o Enter patea con `vx: 17` y `vy` al azar entre −3.5 y 3.5. El portero se mueve `h * (0.45 + 0.13 * sin(t * 1.5))`. Gol: `ゴール!`, `buzz([20, 30, 60])` y el balón vuelve al 30 % × 34 % de la cancha. El marcador es `aria-live="polite"`. La cancha usa `touch-action: pan-y`; el balón, `none`. En pausa el portero se detiene y el tiro funciona; con `reduced` se usa `resolve` y se muestra el resultado sin recorrido. Texto en `ink`, porque el crema sobre ese verde no llega a AA.

- [ ] **Step 4: Twitch y video.** La televisión y el logo que rebota vienen de `P:.tv` y `P:.dvd`, con `transform`. En escritorio, el texto de Twitch va a la izquierda y la televisión a la derecha. El video es una segunda pantalla con título `On repeat`, el nombre del video y `Joma Tech`; es un link a YouTube que, con JavaScript, se cambia por el reproductor. No usa la miniatura de YouTube.

- [ ] **Step 5: Verificar y guardar.** Run: `npm test && npm run test:e2e -- arcade` — Expected: PASS

  ```bash
  git add -A && git commit -m "Add the Arcade floor"
  ```

---

### Task 10: 2F Café

**Files:**

- Create: `src/rooms/cafe/{Coffee,CopyEmail,Ship,BusinessCard}.tsx`
- Modify: `src/rooms/registry.tsx`
- Test: `tests/e2e/cafe.spec.ts`

**Interfaces:**

- Consumes: `RoomDef`, `Go`, `buzz`. Primer uso de Motion: `LazyMotion` con carga diferida y componentes `m`, desde `motion/react`.

- [ ] **Step 1: Escribir las pruebas que fallan.**

  ```ts
  test('copies the address, or shows it when the browser refuses', async ({ page }) => {
  	await page.addInitScript(() => {
  		Object.defineProperty(navigator, 'clipboard', {
  			value: { writeText: () => Promise.reject(new Error('denied')) }
  		});
  	});
  	await open(page, '/#f2');
  	await page.getByRole('button', { name: 'Copy address' }).click();
  	await expect(page.locator('[data-room=coffee]')).toContainText('mrluisfeer@gmail.com');
  });
  test('the card turns over and LinkedIn stays reachable', async ({ page }) => {
  	await open(page, '/#f2');
  	const card = page.getByRole('button', { name: 'Turn the card over' });
  	await card.click();
  	await expect(card).toHaveAttribute('aria-pressed', 'true');
  	await expect(page.locator('[data-room=card] a[href*="linkedin.com"]')).toBeVisible();
  });
  ```

  Run: `npm run test:e2e -- cafe --project=desktop` — Expected: FAIL

- [ ] **Step 2: Construir los tres cuartos** con el arte de `P:#f2`. El café, el vapor, el barco y las olas son ciclos CSS (`loop`); las olas dejan `animateTransform` para respetar la pausa, y el barco zarpa al pasar el cursor (de 12 % a 44 % desde la derecha, en 2.4 s, con `transform`). "Copied ✓" dura 1.7 s y se anuncia con `aria-live`. La tarjeta es un botón que gira con un resorte de Motion, aparte del link a LinkedIn; con `reduced` cambia de cara sin girar.

- [ ] **Step 3: Verificar y guardar.** Run: `npm run test:e2e -- cafe` — Expected: PASS

  ```bash
  git add -A && git commit -m "Add the Café floor"
  ```

---

### Task 11: 1F Shop

**Files:**

- Create: `src/rooms/shop/{Vending,ProjectPanel}.tsx`, `src/rooms/shop/vending.scene.ts`, `src/rooms/shop/Can.tsx`
- Modify: `src/rooms/registry.tsx`, `src/motion/scenes.ts`
- Test: `tests/e2e/shop.spec.ts`

**Interfaces:**

- Consumes: `Project[]`, `SceneHost`, `buzz`.
- Produces: `Vending({ projects }: { projects: Project[] })`, componente de cliente. Avisa a su escena con `root.dispatchEvent(new CustomEvent('can', { detail: { id, color, letter } }))`.

- [ ] **Step 1: Escribir las pruebas que fallan.**

  ```ts
  test('picking a can shows its project', async ({ page }) => {
  	await open(page, '/#f1');
  	const shop = page.locator('[data-room=vending]');
  	await expect(shop.getByRole('heading', { name: 'Monfly' })).toBeVisible();
  	await shop.getByRole('button', { name: 'La Reta' }).click();
  	await expect(shop.getByRole('heading', { name: 'La Reta' })).toBeVisible();
  	await expect(shop.getByRole('heading', { name: 'Monfly' })).toBeHidden();
  	await expect(shop.getByRole('button', { name: 'La Reta' })).toHaveAttribute(
  		'aria-pressed',
  		'true'
  	);
  });
  test('every project is in the HTML', async ({ request }) => {
  	const html = await (await request.get('/')).text();
  	for (const p of site.projects) expect(html).toContain(p.summary);
  });
  ```

  Run: `npm run test:e2e -- shop --project=desktop` — Expected: FAIL

- [ ] **Step 2: Construir la máquina y el panel** con el arte de `P:.vm` y `P:can`. Los seis paneles van en el HTML y solo el elegido queda sin `hidden`; un `<style>` dentro de `<noscript>` los muestra todos apilados. Tres latas por renglón, de una a tres filas según la cantidad de proyectos.

- [ ] **Step 3: Escena.** La lata cae en 0.62 s con rebote, la máquina tiembla 4 px y `buzz([10, 120, 30])`. El contenido cambia al hacer clic, sin esperar a la caída. Elegir otra lata a media caída reinicia la animación.

- [ ] **Step 4: Verificar y guardar.** Run: `npm run test:e2e -- shop` — Expected: PASS

  ```bash
  git add -A && git commit -m "Add the Shop floor"
  ```

---

### Task 12: B1 Live house

**Files:**

- Create: `src/rooms/live/{Stage,Photos}.tsx`
- Modify: `src/rooms/registry.tsx`
- Test: `tests/e2e/live.spec.ts`

**Interfaces:**

- Consumes: `site.music`, `site.photos`, `LazyMotion` como en la Task 10.

- [ ] **Step 1: Escribir la prueba que falla.**

  ```ts
  test('photos move with the button and let the page scroll', async ({ page }) => {
  	await open(page, '/#b1');
  	const top = page.locator('[data-room=photos] [data-top=true] img');
  	const first = await top.getAttribute('alt');
  	await page.getByRole('button', { name: 'Next photo' }).click();
  	await expect(top).not.toHaveAttribute('alt', first!);
  	expect(
  		await page.locator('[data-top=true]').evaluate((el) => getComputedStyle(el).touchAction)
  	).toBe('pan-y');
  });
  ```

  Run: `npm run test:e2e -- live --project=desktop` — Expected: FAIL

- [ ] **Step 2: Escenario.** Luces, disco y público de `P:#b1`, todo con ciclos CSS. Título `Tonight: 1,580 songs`, frase en español y `Go` a Spotify.

- [ ] **Step 3: Fotos.** Pila con `drag="x"` de Motion: pasa a la siguiente al soltar a más de 70 px o a más de 500 px/s; si no, regresa. Cuatro `alt` distintos que describan cada foto. Con `reduced` cambia sin desplazarse.

- [ ] **Step 4: Verificar y guardar.** Run: `npm run test:e2e -- live` — Expected: PASS

  ```bash
  git add -A && git commit -m "Add the Live house floor"
  ```

---

### Task 13: B2 Station y pie

**Files:**

- Create: `src/rooms/station/Train.tsx`
- Modify: `src/rooms/registry.tsx` (se elimina `PlainRoom`), `src/building/Footer.tsx`
- Test: `tests/e2e/station.spec.ts`

**Interfaces:**

- Consumes: `site.links`, `GithubStats.stars`, `site.repositoryUrl`.

- [ ] **Step 1: Escribir las pruebas que fallan.**

  ```ts
  test('keyboard focus stops the train and shows the wagon', async ({ page }) => {
  	await open(page, '/#b2');
  	const wagons = page.locator('[data-room=train] a:not([aria-hidden=true])');
  	await expect(wagons).toHaveCount(site.links.length);
  	for (let i = 0; i < site.links.length; i++) {
  		await wagons.nth(i).focus();
  		await expect(wagons.nth(i)).toBeInViewport({ ratio: 0.9 });
  	}
  });
  test('the footer links to the code with its stars', async ({ page }) => {
  	await open(page);
  	await expect(
  		page.locator('footer a[href="https://github.com/mrluisfer/linktry"]')
  	).toContainText(/\d+/);
  });
  ```

  Run: `npm run test:e2e -- station --project=desktop` — Expected: FAIL

- [ ] **Step 2: Construir la estación** con el letrero y los vagones de `P:#b2`. Dos copias de los vagones forman el ciclo de 34 s; la segunda lleva `aria-hidden` y `tabindex="-1"`. Se detiene con el cursor encima. Con foco de teclado (`:has(:focus-visible)`) o en pausa, el tren deja de animarse y su contenedor pasa a `overflow-x: auto`, para que el navegador traiga el vagón a la vista y se pueda recorrer a mano.

- [ ] **Step 3: Pie.** `Last stop. Thanks for riding.`, link al código con estrellas y link a `CREDITS.md` en el repositorio.

- [ ] **Step 4: Verificar y guardar.** Run: `npm run test:e2e -- station` — Expected: PASS

  ```bash
  git add -A && git commit -m "Add the Station floor and the footer"
  ```

---

### Task 14: Calidad y cierre

**Files:**

- Create: `tests/e2e/{a11y,no-js,budget}.spec.ts`, `scripts/og-image.ts`, `src/app/opengraph-image.png`, `src/app/opengraph-image.alt.txt`, `CREDITS.md`
- Modify: `README.md`, `CLAUDE.md`, `AGENTS.md` (los dos últimos se mantienen idénticos)

- [ ] **Step 1: Escribir las pruebas.**

  ```ts
  for (const sky of ['day', 'night'] as const)
  	test(`no accessibility violations at ${sky}`, async ({ page }) => {
  		await page.addInitScript((s) => localStorage.setItem('linktry-sky', s), sky);
  		await page.goto('/');
  		const { violations } = await new AxeBuilder({ page })
  			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
  			.analyze();
  		expect(violations).toEqual([]);
  	});
  ```

  ```ts
  test.use({ javaScriptEnabled: false });
  test('everything is readable without JavaScript', async ({ page }) => {
  	await page.goto('/');
  	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  	for (const p of site.projects)
  		await expect(page.getByRole('heading', { name: p.name }).last()).toBeVisible();
  	for (const l of site.links)
  		await expect(page.locator(`a[href="${l.url}"]`).first()).toBeAttached();
  });
  ```

  ```ts
  // budget.spec.ts, solo en el proyecto phone: suma encodedDataLength de los scripts por CDP hasta load + 2 s
  expect(scriptBytes / 1024).toBeLessThanOrEqual(220);
  expect(consoleErrors).toEqual([]);
  ```

- [ ] **Step 2: Imagen para compartir.** `scripts/og-image.ts` abre el sitio compilado a 1200×630, de noche, sin guía ni tablero, y guarda `src/app/opengraph-image.png`. Texto alternativo: `Luis Alvarez on the rooftop sign of his building at night`. Agregar a `seo.spec.ts` que `og:image` responde 200.

- [ ] **Step 3: Corregir lo que falle** en los cinco proyectos de Playwright.

  Run: `npm run check && npm run lint && npm test && npm run test:e2e` — Expected: PASS

- [ ] **Step 4: Lighthouse móvil** sobre `npm run start`, tres veces, tomando la mediana.

  Run: `npx -y lighthouse http://localhost:3000 --form-factor=mobile --output=json --output-path=./.lighthouse.json --chrome-flags="--headless"` (archivo ignorado por git)
  Expected: Performance ≥ 90; las otras tres ≥ 95; LCP < 2.5 s; CLS < 0.1. INP se revisa a mano con el panel Performance al patear el balón y elegir latas.

- [ ] **Step 5: Revisión visual** contra la vista previa: 390, 820 y 1440 px, día y noche, con y sin movimiento reducido. Capturas para Luis.

- [ ] **Step 6: Documentación.** `README.md`: qué es, cómo correrlo, cómo agregar un proyecto, una red, una foto o un piso, y cómo consumir `/api/profile`. `CLAUDE.md` y `AGENTS.md`: arquitectura nueva y reglas de este plan, sin las de Svelte. `CREDITS.md`: las tres fuentes (SIL OFL), GSAP, Motion y los íconos de marca.

- [ ] **Step 7: Guardar.**

  ```bash
  git add -A && git commit -m "Verify quality budgets and document the building"
  ```

Publicar en Vercel, hacer push y redirigir el sitio anterior son decisiones de Luis, fuera de este plan.

---

## Vista previa

![Vista previa del edificio: techo, elevador y los pisos 4F y 3F de noche](./2026-12-29-building-preview.svg)
