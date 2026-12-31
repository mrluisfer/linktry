# Linktry: ルイスビル

Luis Alvarez's personal site: a building with a rooftop and six floors. It is not a list of links: every
room has a life of its own. `README.md` explains how to run it and how to change its content.

**Stack:** Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4, GSAP, Motion, Zod,
Vitest, Playwright. Node 26, npm.

## Where things are

- `content/site.ts` holds everything the site says, validated by `content/schema.ts` before each build.
  Adding a project, link or photo is only an edit there. Never write copy that belongs to it in a
  component.
- `src/rooms/registry.tsx` gives each room its size, colors, scene and component. Rooms are server
  components, except the parts that answer to the visitor.
- `src/motion/scene.ts` runs the life of a room. `src/motion/scenes.ts` lists the `*.scene.ts` files,
  which download when their room is one window away.
- `src/app/globals.css` holds the tokens (day and night live in `data-sky` on `<html>`) and shared
  rules. Each component keeps its styles in a CSS Module beside it; Tailwind is for layout and text.
- `src/lib/sky.ts` turns the theme (light, dark, system or auto, by the visitor's clock) into day or night.
- `public/icon.svg` and `public/icon-night.svg` are the logo, the building as a bento box. They share
  one drawing: change both. `layout.tsx` links each to its color scheme.
- `src/building/Sky.tsx` is the sky. `scripts/clouds.ts` draws its clouds (`npm run clouds`): each picture
  holds only shape and light, and the tokens of each sky give it color.
- `src/rooms/cafe/waves.ts` is the water, as numbers: the server draws its first instant and
  `ship.scene.ts` the rest, with the boat on that same surface.
- `src/lib/github.ts` reads GitHub on the server, once an hour, and falls back to
  `content/github-fallback.json`.

## Rules

**Motion**

- Animate only `transform`, `opacity` and `clip-path`. No canvas.
- An endless CSS animation needs the `loop` class; an endless GSAP one goes through `loop()` or
  `onFrame()`. That is what stops it off screen, in a hidden tab and with the pause button.
- GSAP and Motion never animate the same element. GSAP never loads at the start: only scenes import it.
  Motion always goes inside `<Lazy>`, with `m` from `motion/react-m`.
- With `prefers-reduced-motion` the result of an action shows at once, without the trip.

**Content and access**

- A room is complete without its scene and without JavaScript.
- Copy is in English, in a close voice; Japanese and Spanish carry `lang`. Japanese always comes with
  its English.
- WCAG 2.2 AA. Buttons are 44 px; those on the panel may go down to 38 px wide on phones. What a button
  shows is part of its name.
- Links to other sites open in a new tab with `rel="noreferrer"`.
- Assets are our own or freely licensed, and listed in `CREDITS.md`.

**Code**

- Next.js ships the docs of the installed version in `node_modules/next/dist/docs/`: read them before
  trusting memory.
- Imports carry their extension (`.ts`, `.tsx`). Aliases: `@/` is `src/`, `@content/` is `content/`.
- After a new Japanese word or symbol, run `npm run fonts`; a unit test fails otherwise.
- The first load stays under 220 KB of compressed JavaScript; `tests/e2e/budget.spec.ts` checks it.

## Before finishing

Run `npm run check`, `npm run lint`, `npm test` and `npm run test:e2e`. The browser tests reuse a server
on port 3100 if there is one, so stop any old one first.

`CLAUDE.md` and `AGENTS.md` say the same: change both.
