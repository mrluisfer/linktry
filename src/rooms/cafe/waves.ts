/** Water, as numbers: px and seconds. The server draws the first instant and the scene the rest. */

/** Pixels per second squared that make a pond of this size feel like the sea. */
const GRAVITY = 70;
/** How long the sea takes to do the same again, in seconds: in it, each wave goes by a whole number of times. */
export const LAP = 30;
const TURN = (Math.PI * 2) / LAP;
/** How much a crest sharpens and a trough flattens. Zero is a plain sine, which reads as jelly. */
const SHARPNESS = 0.2;
const STEP = 12;

/** One train of waves. A negative length travels to the left. */
export type Swell = { height: number; length: number };

/** The sea from the horizon to the shore. `top` is where the water rests, as a share of the room. */
export const SEA: { top: number; swells: Swell[] }[] = [
	{
		top: 0.585,
		swells: [
			{ height: 1.8, length: 74 },
			{ height: 1.1, length: -41 }
		]
	},
	{
		top: 0.655,
		swells: [
			{ height: 3.6, length: 138 },
			{ height: 2, length: -83 },
			{ height: 0.8, length: 37 }
		]
	},
	{
		top: 0.75,
		swells: [
			{ height: 6.5, length: 224 },
			{ height: 3, length: 118 },
			{ height: 1.6, length: -67 }
		]
	},
	{
		top: 0.875,
		swells: [
			{ height: 7.5, length: 290 },
			{ height: 3.6, length: -151 },
			{ height: 1.8, length: 79 }
		]
	}
];
/** The one the boat floats on. */
export const BOAT_LAYER = 2;
/** Room for the crests above the line where each layer rests. */
export const CREST = 20;

/** How far the water stands above its rest line. Long waves run faster than short ones. */
export function lift(swells: Swell[], x: number, time: number): number {
	let sum = 0;
	for (const { height, length } of swells) {
		const k = (Math.PI * 2) / Math.abs(length);
		const pace = Math.round(Math.sqrt(GRAVITY * k) / TURN) * TURN;
		const angle = k * x - Math.sign(length) * pace * time + length;
		sum += height * (Math.cos(angle) + SHARPNESS * Math.cos(2 * angle));
	}
	return sum;
}

/** The water as a `clip-path`. With `foam`, the edge drops where the crests are, to show it. */
export function outline(swells: Swell[], width: number, time: number, foam = false): string {
	const edge = (x: number) => {
		const up = lift(swells, x, time);
		return CREST - up + (foam ? 1.4 + Math.max(0, up) * 0.42 : 0);
	};
	let path = `M${-STEP} ${edge(-STEP).toFixed(1)}`;
	let here = edge(0);
	for (let x = 0; x <= width + STEP; x += STEP) {
		const next = edge(x + STEP);
		path += `Q${x} ${here.toFixed(1)} ${x + STEP / 2} ${((here + next) / 2).toFixed(1)}`;
		here = next;
	}
	return `path("${path}V999H${-STEP}Z")`;
}
