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
  `Clouds.tsx` sends them across: one goes away when all of it is out, and another comes in.
- `src/rooms/shop/labels.tsx` is what is printed on each can of the machine; a project picks its own with
  `can`.
- `src/rooms/cafe/waves.ts` is the water, as numbers: the server draws its first instant and
  `ship.scene.ts` the rest, with the boat on that same surface.
- `src/building/garden.ts` is the garden below the last stop, as numbers. `garden-paint.ts` paints each
  flower once and `garden.scene.ts` stamps them on every frame.
- `src/building/Batwing.tsx` is an easter egg: some nights, a ship stops in front of the moon.
  `batwing.scene.ts` decides when, and `Moonlight` darkens the whole page meanwhile; in development,
  `/?batwing` sends it at once.
- `src/building/Zuiun.tsx` is the other one: day or night, a lucky cloud of old Japanese paintings crosses the
  window, and turns into cut paper in front of the sun or the moon. `zuiun.ts` is its drawing, as numbers, and
  `zuiun-trip.ts` its trip, which `zuiun.scene.ts` hands to the graphics card; `/?zuiun` sends it at once.
  `turns.ts` gives the sky to one easter egg at a time: a new one has to ask it for its turn.
- `/workshop`, only with `npm run dev`, shows each room and each part on its own, at any width, zoom and
  light. Rooms appear in it by themselves; other parts are listed in `src/workshop/pieces.tsx`. Its pages
  end in `.dev.tsx`, so no build has them.
- `src/rooms/arcade/stadium.ts` is the sound of La Reta, with its recordings in `public/sounds/`. Every sound
  of the site goes through `src/lib/speaker.ts`, and none starts before the visitor plays.
- `src/lib/github.ts` reads GitHub on the server, once an hour, and falls back to
  `content/github-fallback.json`.
- `content/playlist.json` is the box of records of the club. `scripts/playlist.ts` (`npm run playlist`) writes
  it from the public pages of Spotify, without a key, and `src/rooms/live/box.ts` takes them out at random.
- `src/rooms/station/` is the station. The train is a list that scrolls by hand, and each stop of the map
  is a link to its wagon: both work without scripts. Its arrival is CSS, so it never waits for a download.
  `station.scene.ts` keeps the board and the map on the wagon that is in the middle. Left alone, it shows
  the wagons one by one, sends the train away by the left, taking each car out of the page once it is out of
  sight, and lets the next one come in. `ride.ts` is how it pulls, brakes and leans, as numbers.
  `Stickers.tsx` is what is stuck on its wall, drawn between one pillar and the next.
- `src/rooms/live/` is the club: `stage.scene.ts` turns the record with the hand, and `collage.ts` says how far
  a photo may go.

## Rules

**Motion**

- Animate only `transform`, `opacity` and `clip-path`. No canvas, except the garden.
- A gradient has up to eight stops, counting one more at each end that does not reach 0 or 100 %, and no
  `color-mix()` inside: past that, Chrome freezes the first visit while it prepares it. Use several layers.
- An endless CSS animation needs the `loop` class; an endless GSAP one goes through `loop()` or
  `onFrame()`. That is what stops it off screen, in a hidden tab and with the pause button.
  Off screen a `loop` goes back to its start; add `keep` to one that has to go on from where it was.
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
