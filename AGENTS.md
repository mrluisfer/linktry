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
- `src/motion/film.ts` hands the graphics card a motion that is known before it starts, as the sea, the sleeping tail
  or the keeper while nobody plays. A script takes over only while nobody knows what comes next.
- `src/app/globals.css` holds the tokens (day and night live in `data-sky` on `<html>`) and shared
  rules. Each component keeps its styles in a CSS Module beside it; Tailwind is for layout and text.
- `src/lib/sky.ts` turns the theme (light, dark, system or auto, by the visitor's clock) into day or night, and
  the hour into `--arc` on `<html>`: 0 as the sun or the moon rises, 1 as it sets. The theme never changes where it
  is. The boot script writes it first and `followSky()` once a minute; in development, `/?hour=18.5` fixes it.
- The light of the hour comes from `--arc`, in `globals.css`: `--light-height`, `--light-side`, `--light-low`, `--dawn`
  and `--dusk`. A flat color mixes its noon, its dawn and its dusk; what is inside a gradient never uses one of those,
  but a layer for each light or numbers in `rgb()`.
- `public/icon.svg` and `public/icon-night.svg` are the logo, the building as a bento box. They share
  one drawing: change both. `layout.tsx` links each to its color scheme.
- `src/building/Sky.tsx` is the sky. `scripts/clouds.ts` draws its clouds (`npm run clouds`): each picture
  holds only shape and light, and the tokens of each sky give it color.
  `Clouds.tsx` sends them across: one goes away when all of it is out, and another comes in.
  `scripts/moon.ts` paints the moon the same way (`npm run moon`), always full: the ship is cut out against it.
- `src/rooms/shop/labels.tsx` is what is printed on each can of the machine; a project picks its own with
  `can`.
- `src/rooms/cafe/waves.ts` is the water, as numbers: the server draws its first instant and
  `ship.scene.ts` the rest, with the boat on that same surface.
- `src/rooms/cafe/hold-card.ts` is the business card in the hand: a click always turns it over, and a hand that
  moves takes it somewhere else or, with a tool out, draws on it. `card.ts` is how it moves and `drawing.ts` what is
  drawn, as numbers; `hold-pencil.ts` puts each line on its face as an SVG path, outside React.
- `src/building/garden.ts` is the garden below the last stop, as numbers. `garden-paint.ts` paints each
  flower once and `garden.scene.ts` stamps them on every frame.
- `src/building/Sign.tsx` is the sign of the roof, a gate with a roof of its own. `brush.ts` writes the name on it, each
  letter as the strokes of a hand. `Lantern.tsx` is the paper lantern, the same one here and at the exit.
- `src/building/sakura.ts` is the two cherry branches, as numbers, and how they grow. They come up from behind the
  ridge, one on each side, and always stay behind the sign; on a phone they are thinner ones. Each piece of wood is an
  HTML element that holds what grows on it. They never cover the sun or the moon while it is high: a browser test
  checks it. `SakuraPaint` draws the bunches once, and every page with a branch needs it.
- `src/building/wind.ts` is the wind, the same one on the roof, at the exit and in the garden. It does the same again
  every minute, and all of them ask `wind-clock.ts` what time it is, so a gust moves a lantern and the sunflowers below
  it at once. What moves with it has a `data-joint`, how far it goes and how soon it comes back: branches stand and lean
  to the right; the lanterns hang, so theirs is under 0. `wind.scene.ts` writes down a lap of it and hands it to the
  graphics card, one animation at a time in each.
- `src/building/Eave.tsx` is the skirt of tiles over each floor, and at both ends of the building. It is one column
  of the roof, repeated; the corners shear that same column. `EavePaint` draws both once, and every page with an eave
  needs it. `Concrete.module.css` is the wall below it.
- `src/building/Exit.tsx` is the way out of the station, where the building comes down to the garden, drawn from the
  numbers of `exit.ts`, one drawing for phones and another for the rest. `Tunnel.tsx` is what is inside of its arch
  and `Footer.tsx` the sign that hangs in front. Everything Japanese in it is a part that a real exit has.
- What stands on the building is lit, not only colored: it takes the side and the height of the sun or the moon from
  `--light-side` and `--light-height`, and it leaves a shadow on what is behind. A lamp lights what it has around.
- `src/building/Batwing.tsx` is an easter egg: some nights, a ship stops in front of the moon.
  `batwing.scene.ts` decides when, and `Moonlight` darkens the whole page meanwhile; in development,
  `/?batwing` sends it at once.
- `src/building/Zuiun.tsx` is the other one: day or night, a lucky cloud of old Japanese paintings crosses the
  window, yellow and shaded as a cartoon, and turns into cut paper in front of the sun or the moon. `zuiun.ts` is its drawing, as numbers, and
  `zuiun-trip.ts` its trip, which `zuiun.scene.ts` hands to the graphics card; `/?zuiun` sends it at once.
  `turns.ts` gives the sky to one easter egg at a time: a new one has to ask it for its turn. Both wait for the disc
  to be high (`isHigh()`), also with `/?batwing` and `/?zuiun`: add `&hour=22` to see them at any time.
- `src/building/ScrollBar.tsx` is the bar of the page for a mouse, the same one in every browser. It goes over the
  page, and the browser moves it with `animation-timeline`; `scroll-bar.ts` is only the hand that takes it. Without
  scripts, with forced colors or in an older browser, the one of the system comes back, with its colors in `globals.css`.
- `/workshop`, only with `npm run dev`, shows each room and each part on its own, at any width, zoom and
  light. Rooms appear in it by themselves; other parts are listed in `src/workshop/pieces.tsx`. Its pages
  end in `.dev.tsx`, so no build has them.
- `src/rooms/arcade/stadium.ts` is the sound of La Reta, with its recordings in `public/sounds/`. Every sound
  of the site goes through `src/lib/speaker.ts`, and none starts before the visitor plays. A shot makes the stadium
  theirs for some seconds; out of the room, the tab or the window it goes quiet until the next one.
- `src/lib/github.ts` reads GitHub on the server, once an hour, and falls back to
  `content/github-fallback.json`.
- `content/playlist.json` is the box of records of the club. `scripts/playlist.ts` (`npm run playlist`) writes
  it from the public pages of Spotify, without a key, and `src/rooms/live/box.ts` takes them out at random.
- `src/rooms/station/` is the station. The train is a list that scrolls by hand, and each stop of the map
  is a link to its wagon: both work without scripts. Its arrival is CSS, so it never waits for a download.
  `station.scene.ts` keeps the board and the map on the wagon that is in the middle. Left alone, it shows
  the wagons one by one, sends the train away by the left, taking each car out of the page once it is out of
  sight, and lets the next one come in. It arrives once: `data-seen`, which `scene.ts` writes on each room, keeps it
  from doing it again when the visitor comes back. `ride.ts` is how it pulls, brakes and leans, as numbers.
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
- Whatever a script moves on each frame makes Chrome sort every layer of the page again, and this page has many. If the
  motion is known, use CSS or `film()`, with a cut as a `path()`: an `inset()` stays on the main thread. What
  stops has to stop on whole pixels, or its edges blur. To wait, use `every()` and not `onFrame()`.
- One shape of a drawing is see-through with `fill-opacity` or `stroke-opacity`: `opacity` gives it a group of its own.
- Never hide off screen what has a lot of drawing, as the branches: the browser forgets how it was painted, and it
  blinks on the way back.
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
