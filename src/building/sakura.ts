import { seeded } from '@/lib/random.ts';
import { stroke, type Press } from './brush.ts';

/**
 * The cherry branches of the roof, as numbers: `Sakura.tsx` paints them and `wind.scene.ts` moves them. One comes
 * up on each side of the sign, from behind the ridge. They grow as a real one does: the wood changes its way a
 * little at each knot, it gets thinner after each branch that it gives, those come out by turns on one side and on
 * the other, and the blossoms are born on the young wood, each with its stalk.
 */

export interface Blossom {
	x: number;
	y: number;
	size: number;
	turn: number;
	/** 1 is a blossom that looks at us, and less, one that looks up or to a side. */
	open: number;
	/** 0 is in the shadow of its bunch and 2 in the light. */
	tone: 0 | 1 | 2;
}

/** One of the bunches of `bunches()`, or a bud, somewhere on a branch. */
export interface Stamp {
	x: number;
	y: number;
	size: number;
	turn: number;
	design: number | 'bud';
}

/** What moves as one piece, with the pieces that it takes with it. */
export interface Limb {
	/** Where it is born: it turns around that point. */
	from: readonly [x: number, y: number];
	/** How far the wind takes it, in degrees, and how soon it comes back. See wind.ts. */
	reach: number;
	spring: number;
	/** What it takes of the drawing: left, top, width and height. */
	box: readonly [number, number, number, number];
	/** All of its wood in one shape, its lower edge, the line that the light finds, and the marks of its bark. */
	wood: { body: string; dark: string; lit: string; marks: string };
	/** Those that the wood hides in part, and those in front of it. */
	behind: Stamp[];
	front: Stamp[];
	/** How much the lanterns light it at night, from 0 to 1. */
	warm: number;
	limbs: Limb[];
}

export interface Bough {
	wide: number;
	tall: number;
	limb: Limb;
}

interface Sketch {
	/** Where its wood goes by, knot by knot, and how thick it is there. */
	wood: readonly Press[];
	/** Which part of it is old, and has no blossoms: from 0 to 1. */
	bare?: number;
	/** How much wood shows between one bunch and the next. */
	gap?: number;
	/** It is the same branch, which goes on: it only bends here. */
	goesOn?: boolean;
	warm?: number;
	limbs?: readonly Sketch[];
}

const n = (value: number) => Math.round(value * 10) / 10;

/** The golden angle: with it, blossoms fill a bunch without hiding one another. */
const GOLDEN = 2.4;

/** How many blossoms each bunch has: a branch has full ones, and some that are only beginning. */
const DESIGNS = [6, 5, 5, 4, 3, 2] as const;
/** How far the blossoms of a bunch go from its middle. */
const WIDE = 17;

function bunch(count: number, random: () => number): Blossom[] {
	const first = random() * 6;
	const wide = WIDE * Math.sqrt(count / 6);
	const blossoms = Array.from({ length: count }, (_, i): Blossom => {
		const angle = first + i * GOLDEN + random() * 0.8;
		const away = Math.sqrt((i + 0.4) / count) * wide;
		const [x, y] = [Math.cos(angle) * away * 1.15, Math.sin(angle) * away];
		const high = -y / wide + (random() - 0.5) * 0.7;
		// Those of the edge are seen from a side.
		const aside = i > 1 && random() < 0.55;
		return {
			x: n(x),
			y: n(y),
			size: n(0.8 + random() * 0.3),
			turn: Math.round(aside ? (angle * 180) / Math.PI + 90 : random() * 72),
			open: aside ? n(0.5 + random() * 0.25) : 1,
			tone: high > 0.15 ? 2 : high > -0.45 ? 1 : 0
		};
	});
	return blossoms.sort((a, b) => a.tone - b.tone);
}

/** The bunches with which every branch is stamped. */
export function bunches(): Blossom[][] {
	const random = seeded(23);
	return DESIGNS.map((count) => bunch(count, random));
}

interface Spot {
	x: number;
	y: number;
	wide: number;
	/** The way it goes. */
	dx: number;
	dy: number;
}

/** A place on the wood, from 0 to 1 of its length. */
function along(wood: readonly Press[], at: number): Spot {
	const longs = wood.slice(1).map(([x, y], i) => Math.hypot(x - wood[i]![0], y - wood[i]![1]));
	let left = at * longs.reduce((sum, long) => sum + long, 0);
	let i = 0;
	while (i < longs.length - 1 && left > longs[i]!) left -= longs[i++]!;
	const [a, b] = [wood[i]!, wood[i + 1]!];
	const part = Math.min(1, left / longs[i]!);
	return {
		x: a[0] + (b[0] - a[0]) * part,
		y: a[1] + (b[1] - a[1]) * part,
		wide: a[2] + (b[2] - a[2]) * part,
		dx: (b[0] - a[0]) / longs[i]!,
		dy: (b[1] - a[1]) / longs[i]!
	};
}

const length = (wood: readonly Press[]) =>
	wood.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - wood[i]![0], y - wood[i]![1]), 0);

/** A twig of this year: it comes out to one side, and soon it looks for the light. */
function shoot(
	{ x, y, dx, dy, wide }: Spot,
	side: 1 | -1,
	long: number,
	random: () => number
): Press[] {
	const wood: Press[] = [[n(x), n(y), n(Math.min(wide * 0.8, 4))]];
	let angle = Math.atan2(dy, dx) + side * (0.75 + random() * 0.35);
	let [px, py] = [x, y];
	for (let i = 1; i <= 3; i++) {
		// Up is -90 degrees.
		const up = Math.atan2(Math.sin(-Math.PI / 2 - angle), Math.cos(-Math.PI / 2 - angle));
		angle += up * 0.16 + (i % 2 === 0 ? 1 : -1) * side * 0.22;
		px += (Math.cos(angle) * long) / 3;
		py += (Math.sin(angle) * long) / 3;
		wood.push([n(px), n(py), [2.6, 1.9, 1][i - 1]!]);
	}
	return wood;
}

/** The same shape said with fewer letters, each point measured from the last one: the page has hundreds of them. */
function short(path: string): string {
	let [x, y] = [0, 0];
	return path.replace(/([MQL])([^MQLZ]*)/g, (_, letter: string, numbers: string) => {
		const to = numbers.trim().split(/\s+/).map(Number);
		const from = letter === 'M' ? [0, 0] : [x, y];
		[x, y] = [to.at(-2)!, to.at(-1)!];
		const moves = to.map((value, i) => String(n(value - from[i % 2]!)).replace(/^(-?)0\./, '$1.'));
		return (
			(letter === 'M' ? 'M' : letter.toLowerCase()) +
			moves.reduce((all, move) => all + (move.startsWith('-') ? '' : ' ') + move)
		);
	});
}

/** Everything that grows on a piece of wood, and how the wind finds it. */
function limb(
	{ wood, bare = 0.3, gap = 1, warm = 0, limbs = [] }: Sketch,
	random: () => number
): Limb {
	const [first, last] = [wood[0]!, wood.at(-1)!];
	const thick = wood[1]![2];
	const long = length(wood);
	const behind: Stamp[] = [];
	const front: Stamp[] = [];
	const all: (readonly Press[])[] = [wood];

	/** A bunch on one side of the wood, on its stalks. */
	const bloom = (spot: Spot, side: 1 | -1, most: number) => {
		const out = spot.wide / 2 + 5 + random() * 4;
		const stamp: Stamp = {
			x: n(spot.x + spot.dy * side * out),
			y: n(spot.y - spot.dx * side * out),
			size: n((0.82 + random() * 0.28) * most),
			turn: Math.round((random() - 0.5) * 70),
			design: Math.floor(random() * DESIGNS.length)
		};
		(random() < 0.35 ? behind : front).push(stamp);
	};
	const bud = (points: readonly Press[]) => {
		const { x, y, dx, dy } = along(points, 1);
		front.push({
			x: n(x + dx * 4),
			y: n(y + dy * 4),
			size: n(0.75 + random() * 0.3),
			turn: Math.round((Math.atan2(dy, dx) * 180) / Math.PI + 90),
			design: 'bud'
		});
	};

	let side: 1 | -1 = random() < 0.5 ? 1 : -1;
	if (bare < 1) {
		// Young twigs, by turns, and fewer and shorter towards the end.
		for (let at = bare + 0.1; at < 0.86; at += (34 * gap) / long + random() * 0.1) {
			const spot = along(wood, at);
			const twig = shoot(spot, side, (1.25 - at) * (22 + random() * 16), random);
			all.push(twig);
			if (random() < 0.7) bloom(along(twig, 0.85), side, 0.9);
			else bud(twig);
			side = side === 1 ? -1 : 1;
		}
		// Bunches on the wood itself, with gaps: between one and the next, the branch shows.
		for (let at = bare; at < 0.98; at += ((20 + random() * 20) * gap) / long) {
			bloom(along(wood, at), side, 1);
			side = side === 1 ? -1 : 1;
		}
		bud(wood);
	} else {
		// A short spur, right where the old wood bends.
		bloom(along(wood, 0.97), side, 1);
		front.push(behind.pop() ?? front.pop()!);
	}

	// Only where the wood has room for it.
	const wide = wood.filter(([, , w], i) => i < 2 || w > 5);
	const edge = (down: number, part: number) =>
		short(
			stroke(
				wide.map(([x, y, w]) => [x, y + w * down, w * part] as const),
				1
			)
		);
	// The bark of a cherry tree has short lines across.
	const marks = Array.from({ length: thick < 9 ? 0 : Math.floor(long / 11) }, (_, i) => {
		const { x, y, wide, dx, dy } = along(wood, Math.min(0.96, ((i + random() * 0.8) * 11) / long));
		if (wide < 6) return '';
		const [from, to] = [random() * 0.5 - 0.4, 0.16 + random() * 0.2];
		const at = (part: number) => `${n(x - dy * wide * part)} ${n(y + dx * wide * part)}`;
		return short(`M${at(from)}L${at(Math.min(0.4, from + to))}`);
	}).join('');

	const spots = [
		...all.flat(),
		...[...behind, ...front].map(({ x, y, size }) => [x, y, size * 52] as const)
	];
	const limit = (i: 0 | 1, way: 1 | -1) =>
		Math.round(way * Math.max(...spots.map((spot) => way * spot[i] + spot[2] / 2 + 3)));
	const [left, top] = [limit(0, -1), limit(1, -1)];

	// The wind goes to the right: what points up leans to the right, what hangs turns the other way, and what
	// lies across it goes up. The older and thicker, the less.
	const up = (first[1] - last[1]) / Math.hypot(last[0] - first[0], last[1] - first[1]);
	const way = Math.abs(up) > 0.3 ? Math.sign(up) : last[0] > first[0] ? -1 : 1;
	const [most, spring] = (bare === 1 ? [1.6, 0.004] : thick > 9 ? [4.5, 0.007] : [13, 0.014]) as [
		number,
		number
	];
	return {
		from: [first[0], first[1]],
		reach: n(way * most * Math.max(0.7, Math.abs(up))),
		spring,
		box: [left, top, limit(0, 1) - left, limit(1, 1) - top],
		wood: {
			body: all
				.map((points) => short(stroke(points, points === wood && thick > 9 ? 2 : 1)))
				.join(''),
			dark: thick > 9 ? edge(0.3, 0.34) : '',
			lit: edge(-0.1, 0.3),
			marks
		},
		behind,
		front,
		warm,
		limbs: limbs.map((one) => limb(one, random))
	};
}

/** Where a branch is born its wood opens, to hold on to the one that gives it. */
function grown(sketch: Sketch, flip?: number): Sketch {
	const turn = ([x, y, wide]: Press): Press => [flip === undefined ? x : flip - x, y, wide];
	const [root, ...rest] = sketch.wood.map(turn);
	return {
		...sketch,
		wood: [[root![0], root![1], n(root![2] * (sketch.goesOn ? 1 : 1.35))], ...rest],
		limbs: sketch.limbs?.map((one) => grown(one, flip))
	};
}

const WINDOW = { wide: 600, tall: 450 };
const PHONE = { wide: 200, tall: 510 };

/**
 * The one on the left. It is born behind the ridge, at the bottom of its drawing, and it bends towards the sign
 * until it looks over its roof.
 */
const LEFT: Sketch = {
	wood: [
		[194, 452, 17],
		[213, 410, 19],
		[222, 372, 18],
		[246, 335, 17.4],
		[251, 298, 16.4],
		[276, 264, 15.4]
	],
	bare: 1,
	limbs: [
		{
			wood: [
				[276, 264, 15.4],
				[282, 228, 14],
				[307, 196, 13],
				[314, 164, 12],
				[344, 140, 11],
				[362, 116, 10],
				[396, 104, 8.6],
				[424, 82, 7.2],
				[442, 58, 5.6],
				[474, 46, 4],
				[506, 26, 2.6],
				[528, 22, 1]
			],
			bare: 0.2,
			goesOn: true,
			warm: 0.25,
			limbs: [
				{
					wood: [
						[306, 197, 7],
						[290, 168, 6],
						[296, 141, 4.6],
						[284, 121, 3],
						[290, 104, 1.2]
					]
				},
				{
					wood: [
						[282, 230, 7.4],
						[316, 222, 6.2],
						[336, 198, 4.8],
						[366, 194, 3],
						[386, 175, 1.2]
					],
					warm: 0.8
				},
				{
					wood: [
						[424, 83, 6],
						[418, 60, 4.6],
						[430, 41, 3],
						[424, 24, 1.2]
					]
				},
				{
					wood: [
						[442, 59, 4.6],
						[472, 66, 3.6],
						[500, 57, 2.4],
						[530, 62, 1]
					]
				}
			]
		},
		{
			wood: [
				[252, 300, 10.5],
				[222, 271, 10],
				[206, 240, 9],
				[172, 225, 7.8],
				[150, 196, 6.6],
				[116, 188, 5.2],
				[92, 166, 3.8],
				[65, 164, 2.4],
				[46, 152, 1.2]
			],
			bare: 0.34,
			limbs: [
				{
					wood: [
						[206, 242, 6.6],
						[204, 209, 5.6],
						[216, 183, 4.2],
						[208, 158, 1.4]
					]
				},
				{
					wood: [
						[173, 225, 5.8],
						[148, 242, 4.8],
						[124, 240, 3.4],
						[102, 256, 1.2]
					]
				},
				{
					wood: [
						[150, 197, 5.2],
						[142, 168, 4.2],
						[150, 146, 3],
						[142, 126, 1.2]
					]
				}
			]
		},
		{
			wood: [
				[247, 334, 7],
				[278, 326, 6],
				[294, 300, 4.8],
				[322, 292, 3.2],
				[338, 268, 1.2]
			],
			warm: 0.8
		},
		{
			wood: [
				[226, 364, 7.6],
				[196, 342, 6.6],
				[180, 316, 5.2],
				[148, 308, 3.6],
				[128, 286, 1.4]
			]
		}
	]
};

/** The one on the right is its sister, not its reflection. It is drawn from the left too, and then it turns. */
const RIGHT: Sketch = {
	wood: [
		[188, 452, 17],
		[205, 412, 19],
		[221, 374, 18],
		[236, 338, 17.4],
		[262, 310, 16.4],
		[269, 272, 15.4]
	],
	bare: 1,
	limbs: [
		{
			wood: [
				[269, 272, 15.4],
				[294, 240, 14],
				[300, 206, 13],
				[328, 178, 12],
				[336, 148, 11],
				[366, 125, 10],
				[388, 100, 8.6],
				[420, 88, 7],
				[446, 64, 5.4],
				[470, 54, 4],
				[494, 34, 2.6],
				[522, 33, 1]
			],
			bare: 0.2,
			goesOn: true,
			warm: 0.25,
			limbs: [
				{
					wood: [
						[300, 208, 7],
						[280, 180, 6],
						[284, 152, 4.6],
						[270, 132, 3],
						[276, 112, 1.2]
					]
				},
				{
					wood: [
						[295, 241, 7.4],
						[326, 236, 6.2],
						[346, 212, 4.8],
						[374, 206, 3],
						[392, 187, 1.2]
					],
					warm: 0.8
				},
				{
					wood: [
						[388, 101, 6],
						[380, 74, 4.6],
						[390, 53, 3],
						[382, 35, 1.2]
					]
				},
				{
					wood: [
						[446, 65, 4.6],
						[478, 74, 3.6],
						[506, 66, 2.4],
						[532, 73, 1]
					]
				}
			]
		},
		{
			wood: [
				[263, 312, 10.5],
				[236, 288, 10],
				[204, 280, 9],
				[188, 250, 7.8],
				[154, 238, 6.4],
				[134, 210, 5],
				[102, 204, 3.6],
				[84, 184, 2.3],
				[60, 182, 1.2]
			],
			bare: 0.3,
			limbs: [
				{
					wood: [
						[188, 252, 6.4],
						[191, 218, 5.4],
						[178, 194, 4],
						[184, 168, 1.4]
					]
				},
				{
					wood: [
						[155, 238, 5.6],
						[130, 254, 4.4],
						[108, 250, 3],
						[88, 266, 1.2]
					]
				},
				{
					wood: [
						[134, 211, 5],
						[136, 184, 4],
						[124, 162, 2.8],
						[130, 142, 1.2]
					]
				}
			]
		},
		{
			wood: [
				[236, 340, 7],
				[270, 334, 6],
				[290, 308, 4.8],
				[318, 302, 3.2],
				[336, 280, 1.2]
			],
			warm: 0.8
		},
		{
			wood: [
				[221, 376, 7.6],
				[190, 358, 6.6],
				[170, 333, 5.2],
				[138, 328, 3.6],
				[118, 308, 1.4]
			]
		}
	]
};

/** On a phone the sign takes almost all of the width: the branch goes up next to its post. */
const SLIM: Sketch = {
	wood: [
		[6, 510, 11],
		[17, 452, 13],
		[14, 404, 12.4],
		[27, 356, 11.6]
	],
	bare: 1,
	warm: 0.8,
	limbs: [
		{
			wood: [
				[27, 356, 11.6],
				[20, 306, 11],
				[31, 254, 10.4],
				[24, 204, 9.8],
				[38, 158, 9],
				[46, 114, 8.2],
				[68, 85, 7],
				[80, 60, 5.6],
				[108, 46, 4.2],
				[128, 26, 2.6],
				[150, 21, 1]
			],
			bare: 0.14,
			gap: 1.7,
			goesOn: true,
			warm: 0.8,
			limbs: [
				{
					wood: [
						[20, 308, 5.6],
						[6, 280, 4.6],
						[10, 254, 3.4],
						[1, 232, 1.2]
					],
					gap: 1.5,
					warm: 0.8
				},
				{
					wood: [
						[68, 86, 5],
						[56, 63, 4],
						[62, 42, 2.8],
						[53, 26, 1.2]
					],
					warm: 0.8
				},
				{
					wood: [
						[80, 61, 4.6],
						[100, 71, 3.6],
						[126, 66, 2.4],
						[152, 74, 1]
					],
					warm: 0.8
				}
			]
		}
	]
};

export const left = (): Bough => ({ ...WINDOW, limb: limb(grown(LEFT), seeded(31)) });
export const right = (): Bough => ({
	...WINDOW,
	limb: limb(grown(RIGHT, WINDOW.wide), seeded(58))
});
export const slimLeft = (): Bough => ({ ...PHONE, limb: limb(grown(SLIM), seeded(12)) });
export const slimRight = (): Bough => ({
	...PHONE,
	limb: limb(grown(SLIM, PHONE.wide), seeded(77))
});

/** A cherry blossom of radius 10: five petals, each with its notch. */
export function blossom(): string {
	return Array.from({ length: 5 }, (_, i) => {
		const angle = (i / 5) * Math.PI * 2;
		const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
		const at = (x: number, y: number) => `${n(x * cos - y * sin)} ${n(x * sin + y * cos)}`;
		return `M0 0C${at(-5.4, -2.6)} ${at(-6.2, -8.6)} ${at(-1.9, -10)}L${at(0, -8.3)}L${at(1.9, -10)}C${at(6.2, -8.6)} ${at(5.4, -2.6)} 0 0Z`;
	}).join('');
}
