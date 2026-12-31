type Point = readonly [x: number, y: number];

/** Where a curl of the cloud is, how large, and to which side it rolls, from what angle. */
export type Curl = { x: number; y: number; r: number; turn: 1 | -1; from: number };

/** From the farthest to the nearest. It leans to the right, which is where it goes. */
export const CURLS: Curl[] = [
	{ x: -64, y: 5, r: 15, turn: -1, from: 190 },
	{ x: -37, y: -10, r: 24, turn: -1, from: 205 },
	{ x: 52, y: -7, r: 26, turn: 1, from: -25 },
	{ x: 9, y: -25, r: 37, turn: 1, from: -65 },
	{ x: -52, y: 20, r: 15, turn: -1, from: 190 },
	{ x: 78, y: 15, r: 16, turn: 1, from: -20 },
	{ x: -20, y: 16, r: 24, turn: -1, from: 215 },
	{ x: 34, y: 15, r: 28, turn: 1, from: -40 }
];

/** What the curls stand on. */
export const BASE =
	'M-66 24C-68 12-50 4-30 4H66C84 4 91 14 89 24 87 34 79 37 72 33 66 45 46 47 36 39 28 47 6 47-2 38-10 45-28 44-35 36-44 41-62 38-66 24Z';

const round = (value: number) => Math.round(value * 10) / 10;

/** Through the middle of each two points, so it has no corners. */
function smooth(points: Point[], start: 'M' | 'L'): string {
	let path = `${start}${points[0]!.map(round)}`;
	for (let i = 1; i < points.length - 1; i++) {
		const [x, y] = points[i]!;
		const [nextX, nextY] = points[i + 1]!;
		path += `Q${[x, y, (x + nextX) / 2, (y + nextY) / 2].map(round)}`;
	}
	return `${path}L${points.at(-1)!.map(round)}`;
}

/** The stroke of a brush along some points, as a shape: down one side and back up the other. */
function brush(points: Point[], width: (t: number) => number): string {
	const near: Point[] = [];
	const far: Point[] = [];
	points.forEach(([x, y], i) => {
		const [ax, ay] = points[Math.max(0, i - 1)]!;
		const [bx, by] = points[Math.min(points.length - 1, i + 1)]!;
		const half = width(i / (points.length - 1)) / 2 / (Math.hypot(bx - ax, by - ay) || 1);
		const [aside, down] = [(ay - by) * half, (bx - ax) * half];
		near.push([x + aside, y + down]);
		far.unshift([x - aside, y - down]);
	});
	return `${smooth(near, 'M')}${smooth(far, 'L')}Z`;
}

/** The size SPIRAL is drawn at. Every curl has the same one, as large as it needs. */
export const RADIUS = 100;

/** The spiral of a curl comes off its edge, as a wave that breaks, and closes on itself. */
export const SPIRAL = (() => {
	const wide = (t: number) => RADIUS * 0.175 * Math.sin(Math.PI * (t * 0.94)) ** 1.1;
	const points = Array.from({ length: 34 }, (_, i): Point => {
		const t = i / 33;
		const angle = (t * 610 * Math.PI) / 180;
		const edge = 0.97 * (1 - t) ** 0.8 * (1 - 0.16 * Math.sin(Math.PI * t)) + 0.04;
		// Its outer side is what follows the edge.
		const far = RADIUS * edge - wide(t) * 0.5 * (1 - t);
		return [Math.cos(angle) * far, Math.sin(angle) * far];
	});
	return brush(points, wide);
})();

/** The ribbons of air behind it: where they come out, how long they are and which way they roll up. */
export const RIBBONS = [
	{ x: -60, y: 2, long: 66, rise: -12, wide: 9, turn: -1 },
	{ x: -48, y: 19, long: 112, rise: 2, wide: 14, turn: 1 },
	{ x: -30, y: 33, long: 70, rise: 9, wide: 10, turn: 1 }
] as const;

/** A ribbon from its own start to the left. `inside` leaves that part of its width to the color before. */
export function ribbon({ long, rise, wide, turn }: (typeof RIBBONS)[number], inside = 0): string {
	const points = Array.from({ length: 14 }, (_, i): Point => {
		const t = i / 13;
		return [-long * t, rise * t ** 1.3 + Math.sin(t * Math.PI * 1.7) * wide * 0.5 * turn];
	});
	const [endX, endY] = points.at(-1)!;
	const r = wide * 0.62;
	for (let i = 1; i <= 11; i++) {
		const t = i / 11;
		const angle = (-turn * (90 + t * 330) * Math.PI) / 180;
		const far = r * (1 - 0.62 * t);
		points.push([endX + Math.cos(angle) * far, endY + turn * r + Math.sin(angle) * far]);
	}
	return brush(points, (t) =>
		Math.max(0.3, wide * (1 - t) ** 0.8 * (1 - inside) + 1.6 * (1 - inside * 2) * (1 - t / 2))
	);
}
