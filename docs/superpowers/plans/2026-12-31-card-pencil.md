# Card that moves and takes a pencil: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
> Luis approved building it in the same session, in `main`, local, without commits: skip every commit step.

**Goal:** the business card can be dragged around its room and drawn on, and a click still turns it over.

**Architecture:** one gesture on the card, read by `hold-card.ts`: still, it is a click; moving, it drags the card or, with
a tool in hand, draws. `data-tool` on the holder says which tool, so CSS, React and the gesture read the same. Lines are
SVG paths added outside React, painted once per frame at most.

**Tech stack:** pointer events, SVG, the springs that `card.ts` already has. No new dependency, no Motion, no GSAP.

**Spec:** `docs/superpowers/specs/2026-12-31-card-pencil-design.md`

## Global constraints

- Another session is editing the sky: touch only the files named here.
- A click always turns the card. The numbers of the turn in `card.ts` do not change.
- No canvas. Only `transform`, `opacity` and `clip-path` animate. Buttons are 44 px. First load under 220 KB.
- Copy in English. Without JavaScript the pencil is not there.

## Review focus

1. A finger that swipes over the card, without the pencil: the page scrolls and the card stays (task 1).
2. Dragging and letting go over the card: it does not turn over (task 1).
3. A line drawn on the back, or after moving the card: it falls under the tip (task 2).
4. Drawing right after a click, with the card still in the air: nothing breaks, the line starts once it lands (task 2).
5. A narrower window after moving the card: it is still inside (task 1).

---

### Task 1: The card moves

**Files:** `src/rooms/cafe/{card.ts,hold-card.ts,FlipCard.tsx,BusinessCard.module.css}`. Tests: `tests/unit/card.test.ts`,
`tests/e2e/cafe.spec.ts`.

**Consumes:** `keepIn(at, size, wall)` from `src/rooms/live/collage.ts`, `holdToGrab(element, onGrab)` from `src/lib/`.

**Produces:** in `createCard()`, `grab()` (it lifts more and leans as with a pointer over it, until `letGo()`) and
`up(): 0 | 1 | undefined` (the face that looks up, nothing while it turns). In `holdCard()`, `moved(): boolean`, whether the
last gesture was more than a click.

- [ ] Unit tests: `up()` is 0 at rest, `undefined` right after `flip()`, 1 once it lands; grabbed, the card is higher than
      with the pointer over it, and `letGo()` brings it back. See them fail, then write both.
- [ ] E2e tests: a drag moves the card and `aria-pressed` stays `false`; a click after it turns it; dragged 900 px away, a
      quarter of it is inside; after making the window narrower it still is; a swipe scrolls and a finger that waits
      picks it up.
- [ ] The gesture: 3 px with a mouse, 6 with a finger, and it is no longer a click. Pointer capture from then on.

### Task 2: The pencil

**Files:** create `src/rooms/cafe/drawing.ts`, `src/rooms/cafe/hold-pencil.ts`. Modify `hold-card.ts`. Tests:
`tests/unit/drawing.test.ts`, `tests/e2e/cafe.spec.ts`.

**Produces:**

- `INKS = ['ink', 'coral', 'pink']`, also names of tokens, and `type Tool = Ink | 'eraser'`.
- `onCard(at, box, tilt, ratio): Point`, from a place of the window to one of the card, in hundredths of its width from
  its center.
- `lineOf(points): string`, the `d` of a smooth line from the first point to the last.
- `touches(line, from, to, reach): boolean`, whether the eraser meets a line on its way.
- `holdPencil(sheets: SVGSVGElement[])` with `draw(face, tool, points)` and `lift()`.

- [ ] Unit tests: `onCard` undoes a turn and a zoom, with the center at (0, 0); `lineOf` starts and ends where it has to;
      `touches` finds a fast pass between two far points and not a line beside it. See them fail, then write them.
- [ ] A line of more than 300 points goes on in another path, so a long scribble costs the same as a short one.

### Task 3: The tools

**Files:** create `src/rooms/cafe/Tools.tsx`, `src/rooms/cafe/Tools.module.css`. Modify `FlipCard.tsx`,
`BusinessCard.tsx`, `BusinessCard.module.css`, `src/ui/Caption.tsx`, `src/ui/Caption.module.css`, `README.md`, `CLAUDE.md`,
`AGENTS.md`.

**Produces:** `<Tools tool onTake>`, a group named "Draw on the card" with the buttons Draw, Ink, Coral, Pink and Eraser,
all with `aria-pressed`. `Caption` gets `apart`: the link is only its title.

- [ ] E2e tests: the line falls within 3 px of the pointer, on the front, on the back and after moving the card; with the
      pencil in hand a click turns it and a drag does not move it; a drawing on one face is not on the other; the eraser
      takes a line away; putting the pencil away keeps the drawing; a click on the yellow wall opens nothing; every tool
      measures 44 px and is inside the room without covering another.
- [ ] Look at it at 1440, 820 and 390 px, day and night.
- [ ] `npm run check`, `npm run lint`, `npm test`, `npm run test:e2e`.
