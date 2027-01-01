<div align="center">

# ルイスビル · Luis's building

My links, projects and music, as a building you explore floor by floor.

[![The rooftop at night: a sign that reads Luis Alvarez over the city](src/app/opengraph-image.png)](https://linktree-mrluisfer.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

</div>

> 🥈 The first version of this project won **second place** in EDTeam's contest for the best Linktree
> clone in React, among 50+ developers from Latin America.
> [See the challenge →](https://ed.team/comunidad/crea-una-app-en-react-y-gana-un-mes-premium-en-edteam)

## What is inside

| Floor | What you find                                                                                                         |
| ----- | --------------------------------------------------------------------------------------------------------------------- |
| RF    | A wooden sign with the name written by brush, and lanterns that say welcome and cherry branches, all in the same wind |
| 4F    | Studio: a desk with a cat who naps (up to a point), GitHub next door, the portfolio behind blinds, Figma, LeetCode    |
| 3F    | Arcade: a football pitch with a keeper to beat, Twitch, the video on repeat                                           |
| 2F    | Connect with me: contact over two cups of tea, a ship at sea, a card to turn over, move and draw on                   |
| 1F    | Shop: a vending machine with one can per project                                                                      |
| B1    | Live house: the playlist and a pile of concert photos                                                                 |
| B2    | Station: a train with a wagon per link, and a map of the line that brings the one you pick                            |
| Below | The exit of the station, onto a garden: sunflowers in the wind, which lose petals when you go by                      |

The sky follows the clock of whoever visits: the sun and the moon rise on the left, go over the top and set on the
right, and their light colors the whole building on the way. The button on the panel also offers light, dark and the
theme of the device. A theme picks the sun or the moon; where it is depends only on the hour.

It works without JavaScript, with a keyboard, with a screen reader and at 320 px wide. Endless motion
stops off screen, with the pause button, and for anyone who asked their system for less motion.

## Run it

You need **Node.js 26**.

```sh
npm install
npm run dev
```

| Command            | What it does                                                         |
| ------------------ | -------------------------------------------------------------------- |
| `npm run dev`      | Development server on <http://localhost:3000>                        |
| `npm run build`    | Checks `content/site.ts` and builds for production                   |
| `npm start`        | Serves the last build                                                |
| `npm run check`    | Types                                                                |
| `npm run lint`     | Prettier and ESLint                                                  |
| `npm run format`   | Formats everything                                                   |
| `npm test`         | Unit tests                                                           |
| `npm run test:e2e` | Tests in Chrome, Safari and Firefox (once: `npx playwright install`) |
| `npm run fonts`    | Rebuilds the fonts with the characters the site uses                 |
| `npm run clouds`   | Draws the clouds of the rooftop again                                |
| `npm run moon`     | Paints the moon again                                                |
| `npm run og`       | Retakes the picture for social networks, with `npm start` running    |

With the development server running, <http://localhost:3000/workshop> shows every room and every part on its own,
at the width of a phone or a desktop, up close, by day and by night. <http://localhost:3000/?hour=18.5> shows the
building at half past six in the evening, or at any other hour.

## Change what it says

Everything lives in [`content/site.ts`](content/site.ts). The build stops with a clear message if
something is missing or an address is wrong.

**A project.** Save its picture in `public/images/projects/` (landscape, around 1920 × 1000) and add it to
`projects`. It becomes a can in the machine, which holds nine:

```ts
{
	id: 'my-project',
	name: 'My Project',
	short: 'Mine', // the label under the can, up to 9 characters
	url: 'https://my-project.com',
	repository: 'https://github.com/me/my-project', // optional: its code
	summary: 'One line about what it does.',
	image: '/images/projects/my-project.webp',
	color: '#ff5c39',
	can: 'soda' // optional: soda, peach, pixel, drip, striker or terminal
}
```

Without `can`, its can is of its `color` with its first letter. The six designs are drawn in
[`src/rooms/shop/labels.tsx`](src/rooms/shop/labels.tsx), and `/workshop/cans` shows them all.

**A link.** Add it to `links`: it becomes a wagon and joins the search engine data. Taking one out also means
taking its room off `floors`, if it has one: the build tells you which.

**A logo.** Save the SVG in `src/ui/brands/` and name it in [`src/ui/Brand.tsx`](src/ui/Brand.tsx). With the
`id` of a link, it shows up in the window of its wagon; anywhere else, it is `<Brand id="figma" />`. Good
places to find one: [SVGL](https://svgl.app), [Iconify](https://icon-sets.iconify.design) and
[SVG Brand](https://svgbrand.com/logos).

**A photo.** Save it in `public/images/instagram/` and add it to `photos` with an `alt` that says what is
in it and a `title`, up to 28 characters, that is written on its white edge: the band, the place, the year…

**The playlist.** `music` holds its address, the picture of the first record and how many songs it has, kept by
hand. The other records come out at random from [`content/playlist.json`](content/playlist.json), which a script
fills without a key of Spotify; the playlist only has to be public:

- `npm run playlist` takes its first hundred songs, all that its public page tells.
- For more, open the playlist in the Spotify app for computers, press Ctrl+A and Ctrl+C, paste the links in a
  text file and run `npm run playlist -- songs.txt`. The box holds 600: out of a longer list, some at random.

**A floor.** Add it to `floors` with the rooms it holds, and the panel gets its
button. A new kind of room needs three things: its id in
`ROOM_IDS` ([`content/schema.ts`](content/schema.ts)), its component in `src/rooms/`, and its size and
colors in [`src/rooms/registry.tsx`](src/rooms/registry.tsx). A new floor id goes in the schema too.

**The sign of the roof.** `kana` is the name in Japanese, with a dot before the surname, and `welcome` what the
lanterns say, a letter in each. The brush only knows the letters of this name: teach it another in
[`src/building/brush.ts`](src/building/brush.ts), stroke by stroke. The build stops if one is missing.

**What the terminal types.** The commands and their answers are in
[`src/rooms/studio/session.ts`](src/rooms/studio/session.ts).

After writing a new Japanese word or symbol, run `npm run fonts`.

## Use it from another site

`GET /api/profile` answers with the same content as data, open to any origin and refreshed every hour:

```ts
const { profile, projects, links } = await fetch(
	'https://linktree-mrluisfer.vercel.app/api/profile'
).then((response) => response.json());
```

Pictures come with their full address. `version` goes up if a field ever changes meaning or goes away.
The shape is `PublicProfile`, in [`src/lib/public-profile.ts`](src/lib/public-profile.ts).

## How it is built

```
content/        what the site says, and the rules it must follow
src/app/        page, metadata, sitemap, robots, manifest and API
src/building/   roof, sky, floors, panel, exit and garden
src/rooms/      one folder per floor, one component per room
src/motion/     when things move: scenes, preferences, gestures
src/lib/        GitHub, sky, search engine data, haptics
src/ui/         captions and buttons
```

The server sends the whole page as HTML and refreshes it every hour. Each room is complete on its own;
its animation is a separate `*.scene.ts` file that downloads when the room is about to show. If GitHub
does not answer, the last saved numbers are used.

## Deploy

Import the repository in [Vercel](https://vercel.com/new); it needs no settings or variables. If the
address changes, update `url` in `content/site.ts`: everything else derives from it.

## License

MIT. Fonts, libraries and media are listed in [CREDITS.md](CREDITS.md).
