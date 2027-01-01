/**
 * A brush, as numbers. A stroke is where the hand goes and how hard it presses on the way; what comes out is
 * the shape of its ink. The name on the sign is written with it, and the cherry branches too.
 */

/** Where the brush goes by, and how wide its mark is there. */
export type Press = readonly [x: number, y: number, wide: number];

interface Spot {
	x: number;
	y: number;
	wide: number;
	/** To its left, as it goes. */
	nx: number;
	ny: number;
}

const round = (value: number) => Math.round(value * 10) / 10;
const at = (x: number, y: number) => `${round(x)} ${round(y)}`;

/** The same way with no corners: it goes through each point, and its width changes little by little. */
function smooth(points: readonly Press[], steps: number): Spot[] {
	const spots: { x: number; y: number; wide: number }[] = [];
	const point = (i: number) => points[Math.min(Math.max(i, 0), points.length - 1)]!;
	for (let i = 0; i < points.length - 1; i++) {
		const [a, b, c, d] = [point(i - 1), point(i), point(i + 1), point(i + 2)];
		const last = i === points.length - 2;
		for (let s = 0; s < steps + Number(last); s++) {
			const t = s / steps;
			const along = (k: 0 | 1 | 2) =>
				0.5 *
				(2 * b[k] +
					(c[k] - a[k]) * t +
					(2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
					(3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
			spots.push({ x: along(0), y: along(1), wide: Math.max(along(2), 0.4) });
		}
	}
	return spots.map((spot, i) => {
		const [before, after] = [spots[Math.max(i - 1, 0)]!, spots[Math.min(i + 1, spots.length - 1)]!];
		const [dx, dy] = [after.x - before.x, after.y - before.y];
		const long = Math.hypot(dx, dy) || 1;
		return { ...spot, nx: dy / long, ny: -dx / long };
	});
}

/** A curve that goes by the middle of each pair of points. */
function curve(points: readonly (readonly [number, number])[]): string {
	return points
		.slice(1)
		.map(([x, y], i) => {
			const [px, py] = points[i]!;
			return i === 0 ? '' : `Q${at(px, py)} ${at((px + x) / 2, (py + y) / 2)}`;
		})
		.join('');
}

/**
 * The ink of a stroke. The brush comes down leaning, so it begins with a slanted edge; where the width goes to
 * nothing it leaves the paper in a point, and otherwise it stops and leaves a round end.
 */
export function stroke(points: readonly Press[], steps = 6): string {
	const spots = smooth(points, steps);
	const [first, last] = [spots[0]!, spots.at(-1)!];
	const side = (way: 1 | -1) =>
		spots.map(
			({ x, y, wide, nx, ny }) => [x + (nx * wide * way) / 2, y + (ny * wide * way) / 2] as const
		);
	const [left, right] = [side(1), side(-1).reverse()];
	// Ahead is (-ny, nx): one corner of the beginning stays behind, and the other goes on.
	const lean = first.wide * 0.34;
	const head = [left[0]![0] + first.ny * lean, left[0]![1] - first.nx * lean] as const;
	const round = last.wide * 0.55;
	const tip = [last.x - last.ny * round, last.y + last.nx * round] as const;
	return (
		`M${at(...head)}${curve([head, ...left, tip])}` +
		`Q${at(...tip)} ${at(...right[0]!)}${curve([right[0]!, ...right, head])}Z`
	);
}

/** Where the brush runs out of ink: thin lines of bare wood, along the second half of a stroke. */
export function dry(points: readonly Press[], lines: readonly number[], from = 0.5): string {
	const spots = smooth(points, 6);
	return lines
		.map((across, i) => {
			const start = Math.floor(spots.length * (from + (i % 3) * 0.07));
			const end = Math.ceil(spots.length * (0.9 - (i % 2) * 0.08));
			return spots
				.slice(start, end)
				.map(
					({ x, y, wide, nx, ny }, j) =>
						`${j ? 'L' : 'M'}${at(x + nx * wide * across, y + ny * wide * across)}`
				)
				.join('');
		})
		.join('');
}

/** Each letter in a square of 100, in the order in which it is written. */
const KANA: Record<string, readonly (readonly Press[])[]> = {
	ル: [
		[
			[30, 16, 13],
			[30, 40, 10],
			[24, 64, 8],
			[6, 90, 1]
		],
		[
			[54, 10, 13],
			[55, 40, 9],
			[54, 72, 11],
			[57, 83, 13],
			[70, 78, 9],
			[96, 50, 1]
		]
	],
	イ: [
		[
			[76, 8, 14],
			[62, 27, 11],
			[40, 45, 7],
			[8, 62, 1]
		],
		[
			[53, 36, 11],
			[54, 56, 9],
			[53, 78, 10],
			[52, 93, 13]
		]
	],
	ス: [
		[
			[16, 22, 11],
			[42, 20, 8],
			[68, 16, 11],
			[75, 22, 14],
			[62, 46, 10],
			[40, 70, 7],
			[6, 91, 1]
		],
		[
			[50, 54, 5],
			[66, 66, 9],
			[80, 78, 13],
			[90, 88, 15]
		]
	],
	ア: [
		[
			[10, 22, 11],
			[44, 20, 8],
			[78, 15, 11],
			[86, 21, 14],
			[76, 36, 9],
			[56, 50, 1]
		],
		[
			[47, 36, 11],
			[47, 54, 10],
			[40, 74, 7],
			[18, 95, 1]
		]
	],
	バ: [
		[
			[34, 32, 12],
			[29, 50, 10],
			[20, 70, 7],
			[4, 90, 1]
		],
		[
			[54, 28, 6],
			[66, 46, 9],
			[80, 68, 13],
			[92, 86, 16]
		],
		[
			[70, 8, 5],
			[76, 15, 8],
			[80, 22, 9]
		],
		[
			[85, 2, 5],
			[91, 9, 8],
			[95, 16, 9]
		]
	],
	レ: [
		[
			[26, 10, 14],
			[27, 40, 10],
			[26, 72, 11],
			[30, 86, 14],
			[50, 76, 9],
			[94, 40, 1]
		]
	],
	'・': [
		[
			[44, 44, 12],
			[50, 50, 17],
			[56, 57, 14]
		]
	]
};

/** A word, letter by letter: what is ink, and what the ink did not cover. */
export function write(word: string): { ink: string; bare: string }[] {
	return [...word].map((letter) => {
		const strokes = KANA[letter];
		if (!strokes) throw new Error(`The brush does not know how to write ${letter}`);
		const long = strokes.filter((points) => points.length > 3);
		return {
			ink: strokes.map((points) => stroke(points)).join(''),
			bare: long
				.map((points, i) => dry(points, i ? [0.18, -0.2] : [-0.12, 0.24, 0.04], 0.56))
				.join('')
		};
	});
}
