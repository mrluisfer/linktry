/** Where a photo may be left, as numbers. */

export type Point = { x: number; y: number };
export type Size = { width: number; height: number };

/** How much of a photo always stays inside the room, by area. */
export const STAYS = 1 / 4;

/** Further out than this it is all the same: a photo at the very edge would slide too fast. */
const SLIVER = 0.05;

/** How much of a side shows, from 0 to 1. */
const showing = (at: number, side: number, wall: number) =>
	Math.min(1, Math.max(SLIVER, (Math.min(at + side, wall) - Math.max(at, 0)) / side));

/** The nearest place along one side where `part` of it shows. */
const place = (at: number, side: number, wall: number, part: number) =>
	at < 0 ? Math.max(at, (part - 1) * side) : Math.min(at, wall - part * side);

/**
 * Lets a photo leave through any edge while a quarter of it still shows: three quarters out of one side,
 * or half and half out of a corner. `at` is its corner, measured from the corner of the wall.
 */
export function keepIn(at: Point, photo: Size, wall: Size): Point {
	const across = showing(at.x, photo.width, wall.width);
	const down = showing(at.y, photo.height, wall.height);
	const more = Math.max(1, Math.sqrt(STAYS / (across * down)));
	const wide = Math.min(1, across * more);
	// Once a side shows whole it has nothing else to give, and the other one gives the rest.
	const tall = Math.min(1, Math.max(down * more, STAYS / wide));
	return {
		x: place(at.x, photo.width, wall.width, Math.max(wide, STAYS / tall)),
		y: place(at.y, photo.height, wall.height, tall)
	};
}
