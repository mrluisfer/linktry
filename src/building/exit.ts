/**
 * The way out of the station, as numbers: `Exit.tsx` draws it. The middle of the stairs is x = 0, and y goes
 * down from the eave to the lawn.
 */

export interface Arch {
	/** From the middle to its inner side. */
	half: number;
	top: number;
	/** Where it stands: the stairs go up, so the far ones stand higher. */
	foot: number;
	/** Of its edge, seen from the front. */
	thick: number;
}

export interface Step {
	/** Its upper edge, the far one, and the lower one. */
	from: number;
	to: number;
	/** Half of its width at each of them. */
	far: number;
	near: number;
	/** How close to the light it is, from 0 to 1. */
	light: number;
}

export interface Post {
	x: number;
	y: number;
	tall: number;
}

export interface Mouth {
	width: number;
	height: number;
	/** The sign that hangs in front, to cast its shadow: half of its width, and its two edges. */
	board: { half: number; top: number; foot: number };
	/** Where the two bars of the sign are, from the middle. */
	hang: number;
	/** The light of the platform: how high it is, and how far it reaches to a side and up. */
	light: { y: number; wide: number; tall: number };
	/** Each gate of the tickets, from the middle. */
	gates: number[];
	/** From the one of the facade to the one that gives onto the platform. */
	arches: Arch[];
	steps: Step[];
	/** One side of the handrail, from the nearest post. The other is its reflection. */
	posts: Post[];
}

const STEPS = 13;
/** Each step looks this much smaller than the one before. */
const FARTHER = 0.9;

const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/**
 * `half` is that of the arch of the facade and `top` its height. The others fit inside, below `sign`, where
 * the sign ends.
 */
export function mouth(size: {
	width: number;
	height: number;
	half: number;
	top: number;
	sign: number;
	/** How wide the last arch is, next to the first. */
	deep: number;
	hang: number;
	/** Half of the sign, and where it begins. */
	board: [half: number, top: number];
}): Mouth {
	const { width, height, half, top, sign, deep, hang, board } = size;
	const landing = sign + 150;
	const [far, near] = [half * deep, half * 0.84];
	const edge = (y: number) => mix(far, near, (y - landing) / (height - landing));

	const inner = [0, 0.4, 0.74, 1].map((t) => {
		const foot = mix(mix(landing, height, 0.52), landing, t);
		return {
			half: edge(foot) + mix(16, 7, t),
			top: sign + mix(30, 75, t),
			foot,
			thick: mix(20, 8, t)
		};
	});

	const steps: Step[] = [];
	const first = ((height - landing) * (1 - FARTHER)) / (1 - FARTHER ** STEPS);
	for (let i = 0, y = height; i < STEPS; i++) {
		const from = y - first * FARTHER ** i;
		steps.push({ from, to: y, far: edge(from), near: edge(y), light: i / (STEPS - 1) });
		y = from;
	}

	const posts = [0.06, 0.4, 0.68, 0.88, 1].map((t) => {
		const y = mix(height, landing, t);
		return { x: edge(y) + mix(12, 3, t), y, tall: mix(104, 30, t) };
	});

	const between = Math.round(far / 24);
	const gates = Array.from(
		{ length: between + 1 },
		(_, i) => ((i - between / 2) * far * 1.76) / between
	);
	const lamp = landing - 26;

	return {
		width,
		height,
		board: { half: board[0], top: board[1], foot: sign },
		hang,
		light: { y: lamp, wide: half * 1.14, tall: (lamp - top) * 1.12 },
		gates,
		arches: [{ half, top, foot: height, thick: 26 }, ...inner],
		steps,
		posts
	};
}

/**
 * The shadow that something of `half` leaves on the stairs, from where it stands to `down`. The light comes
 * from the end of the tunnel, so it opens as the stairs do.
 */
export function shadow(
	{ steps }: Mouth,
	x: number,
	half: number,
	from: number,
	down: number
): string {
	const [last, first] = [steps.at(-1)!, steps[0]!];
	const edge = (y: number) =>
		mix(last.far, first.near, (y - last.from) / (first.to - last.from)) / last.far;
	const [near, far] = [edge(down) / edge(from), 1];
	const round = (n: number) => Math.round(n * 10) / 10;
	return (
		`M${round((x - half) * far)} ${round(from)}H${round((x + half) * far)}` +
		`L${round((x + half) * near)} ${round(down)}H${round((x - half) * near)}Z`
	);
}

/** A basket arch, as wide as it can be for its height. `grow` is how far outside of it. */
export function archPath({ half, top, foot }: Arch, grow = 0): string {
	const [h, t] = [half + grow, top - grow];
	const spring = t + Math.min(h * 0.66, 168);
	const shoulder = mix(t, spring, 0.4);
	const round = (...points: number[]) => points.map((n) => Math.round(n * 10) / 10).join(' ');
	return (
		`M${round(-h, foot)}V${round(spring)}C${round(-h, shoulder, -h * 0.66, t, 0, t)}` +
		`S${round(h, shoulder, h, spring)}V${round(foot)}Z`
	);
}

/** The sunflower of the emblem: pointed petals around its heart, in a box from -50 to 50. */
export function petals(count = 14): string {
	const at = (far: number, turn: number) => {
		const angle = (turn / count) * Math.PI * 2;
		return `${(Math.sin(angle) * far).toFixed(1)} ${(-Math.cos(angle) * far).toFixed(1)}`;
	};
	return Array.from(
		{ length: count },
		(_, i) =>
			`M${at(21, i - 0.3)}Q${at(40, i - 0.48)} ${at(49, i)}Q${at(40, i + 0.48)} ${at(21, i + 0.3)}Z`
	).join('');
}
