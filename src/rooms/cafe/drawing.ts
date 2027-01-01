/**
 * What is drawn on a card, as numbers. A point is measured from the center of the card, in hundredths of
 * its width, so the drawing follows the card when it changes size. `hold-pencil.ts` puts it on the page.
 */

export type Point = { x: number; y: number };
type Box = { left: number; top: number; width: number; height: number };

/** What the pencil writes with: each one is a token of `globals.css`, and shows on both faces. */
export const INKS = ['ink', 'coral', 'pink'] as const;
export type Tool = (typeof INKS)[number] | 'eraser';

/**
 * Where a place of the window falls on a card that lies flat. `box` is what the card takes in the window,
 * `tilt` its turn on the wall, in degrees, and `ratio` its height for each unit of width.
 */
export function onCard(at: Point, box: Box, tilt: number, ratio: number): Point {
	const turn = (tilt * Math.PI) / 180;
	const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
	const unit = box.width / (cos + ratio * Math.abs(sin)) / 100;
	const x = (at.x - box.left - box.width / 2) / unit;
	const y = (at.y - box.top - box.height / 2) / unit;
	return { x: x * cos + y * sin, y: y * cos - x * sin };
}

const round = (value: number) => Math.round(value * 100) / 100 || 0;
const write = ({ x, y }: Point) => `${round(x)} ${round(y)}`;

/** The path of a line: it bends at each point and passes halfway between them, so no corner shows. */
export function lineOf(points: Point[]): string {
	const last = points.at(-1);
	if (!last) return '';
	let line = `M${write(points[0]!)}`;
	for (let i = 1; i < points.length - 1; i++) {
		const [at, next] = [points[i]!, points[i + 1]!];
		line += `Q${write(at)} ${write({ x: (at.x + next.x) / 2, y: (at.y + next.y) / 2 })}`;
	}
	return `${line}L${write(last)}`;
}

/** How far a point is from the piece of line between two others. */
function distance(at: Point, from: Point, to: Point): number {
	const [x, y] = [to.x - from.x, to.y - from.y];
	const length = x * x + y * y;
	const along = length && ((at.x - from.x) * x + (at.y - from.y) * y) / length;
	const near = Math.min(1, Math.max(0, along));
	return Math.hypot(at.x - from.x - x * near, at.y - from.y - y * near);
}

/** Whether an eraser that goes `from` one point `to` another meets a line. `reach` is its radius. */
export function touches(line: Point[], from: Point, to: Point, reach: number): boolean {
	const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / reach));
	for (let step = 0; step <= steps; step++) {
		const at = {
			x: from.x + ((to.x - from.x) * step) / steps,
			y: from.y + ((to.y - from.y) * step) / steps
		};
		if (line.some((point, i) => distance(at, line[i - 1] ?? point, point) <= reach)) return true;
	}
	return false;
}
