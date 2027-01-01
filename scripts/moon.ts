/**
 * Paints the moon of the rooftop: its seas where they really are, its craters and its rays. Run
 * `npm run moon` after changing something.
 *
 * As with the clouds, the picture only says how solid the moon is (alpha) and how much light it gets (gray).
 * The colors come from the sky, through CSS masks: see src/building/Sky.module.css.
 */
import sharp from 'sharp';
import { seeded } from '../src/lib/random.ts';

type Point = [x: number, y: number, z: number];

const OUT = 'src/building/moon.avif';
const SIDE = 480;
/** Each pixel is the average of this many by this many. */
const FINE = 2;
/** From the left and above: on a round thing, it is what tells a hole from a hill. */
const LIGHT: Point = [-0.6, 0.66, 0.45];

const smooth = (from: number, to: number, value: number) => {
	const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
	return t * t * (3 - 2 * t);
};
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Between two places, in degrees. */
const apart = (a: Point, b: Point) => (Math.acos(Math.min(1, dot(a, b))) * 180) / Math.PI;

/** A place by its latitude and longitude, as maps of the moon give them. */
function place(north: number, east: number): Point {
	const [lat, lon] = [(north * Math.PI) / 180, (east * Math.PI) / 180];
	return [Math.sin(lon) * Math.cos(lat), Math.sin(lat), Math.cos(lon) * Math.cos(lat)];
}

/** Noise without a seam, from -1 to 1. */
function noise(seed: number) {
	const SIZE = 32;
	const random = seeded(seed);
	const cells = Float32Array.from({ length: SIZE ** 3 }, () => random() * 2 - 1);
	const at = (x: number, y: number, z: number) =>
		cells[((z & 31) * SIZE + (y & 31)) * SIZE + (x & 31)]!;
	const mix = (a: number, b: number, t: number) => a + (b - a) * t;
	return (x: number, y: number, z: number) => {
		const [xi, yi, zi] = [Math.floor(x), Math.floor(y), Math.floor(z)];
		const [u, v, t] = [x - xi, y - yi, z - zi].map((s) => s * s * (3 - 2 * s)) as Point;
		const side = (k: number) =>
			mix(
				mix(at(xi, yi, k), at(xi + 1, yi, k), u),
				mix(at(xi, yi + 1, k), at(xi + 1, yi + 1, k), u),
				v
			);
		return mix(side(zi), side(zi + 1), t);
	};
}

const grain = noise(17);
/** The same noise at several sizes, each one half as strong as the one before. */
function rough([x, y, z]: Point, size: number, octaves: number, from = 0) {
	let sum = 0;
	for (let i = 0; i < octaves; i++) {
		const scale = size * 2 ** i;
		sum += grain(x * scale + from, y * scale + from * 2, z * scale - from) * 0.5 ** (i + 1);
	}
	return sum;
}

/** The seas: where, how wide in degrees and how dark. */
const SEAS = [
	{ name: 'Imbrium', at: place(34, -17), wide: 19, dark: 0.95 },
	{ name: 'Serenitatis', at: place(27, 18), wide: 11.5, dark: 0.95 },
	{ name: 'Tranquillitatis', at: place(9, 30), wide: 14, dark: 1 },
	{ name: 'Crisium', at: place(17, 59), wide: 8.5, dark: 1 },
	{ name: 'Fecunditatis', at: place(-6, 51), wide: 12, dark: 0.85 },
	{ name: 'Nectaris', at: place(-15, 35), wide: 6.5, dark: 0.85 },
	{ name: 'Vaporum', at: place(13, 4), wide: 5.5, dark: 0.7 },
	{ name: 'Insularum', at: place(6, -28), wide: 12, dark: 0.75 },
	{ name: 'Cognitum', at: place(-10, -23), wide: 9, dark: 0.85 },
	{ name: 'Nubium', at: place(-21, -16), wide: 12, dark: 0.85 },
	{ name: 'Humorum', at: place(-24, -39), wide: 8, dark: 0.95 },
	{ name: 'Procellarum', at: place(18, -56), wide: 19, dark: 0.85 },
	{ name: 'Procellarum, south', at: place(-4, -50), wide: 13, dark: 0.8 },
	...[-42, -28, -14, 0, 14, 28].map((east) => ({
		name: 'Frigoris',
		at: place(57 + Math.abs(east) * -0.08, east),
		wide: 4.6,
		dark: 0.65
	}))
];

/** The young craters, still white, and the dust they threw: how wide each one is, and how far it got. */
const SPLASHES = [
	{ name: 'Tycho', at: place(-43, -11), wide: 2.6, far: 62, rays: 15, bright: 0.55 },
	{ name: 'Copernicus', at: place(10, -20), wide: 2.6, far: 17, rays: 11, bright: 0.5 },
	{ name: 'Kepler', at: place(8, -38), wide: 1.5, far: 11, rays: 9, bright: 0.5 },
	{ name: 'Aristarchus', at: place(24, -47), wide: 1.7, far: 7, rays: 7, bright: 0.7 },
	{ name: 'Proclus', at: place(16, 47), wide: 1.3, far: 9, rays: 7, bright: 0.5 },
	{ name: 'Langrenus', at: place(-9, 61), wide: 2.3, far: 8, rays: 7, bright: 0.35 },
	{ name: 'Stevinus', at: place(-32, 54), wide: 1.6, far: 13, rays: 9, bright: 0.45 }
];

const random = seeded(61);
/** All the other craters: many small ones for each large one. */
const CRATERS = Array.from({ length: 620 }, () => {
	const [y, turn] = [random() * 2 - 1, random() * Math.PI];
	const flat = Math.sqrt(1 - y * y);
	return {
		at: [Math.cos(turn) * flat, y, Math.sin(turn) * flat] as Point,
		wide: 0.8 + 3.6 * random() ** 6
	};
});

function seaAt(at: Point): number {
	const shore = rough(at, 4, 6) * 0.95;
	let sea = 0;
	for (const { at: middle, wide, dark } of SEAS) {
		const far = apart(at, middle) / wide + shore;
		// Two seas that meet are one, without a line between them.
		if (far < 1.3) sea = 1 - (1 - sea) * (1 - dark * smooth(1.3, 0.72, far));
	}
	return sea;
}

/** How much a crater lifts or sinks the ground, at a distance of 1 from its middle at the rim. */
const bowl = (far: number) =>
	far < 1 ? (far * far - 1) * 0.55 + 0.34 * smooth(0.62, 1, far) : 0.34 * smooth(1.5, 1, far);

/** The ground as light finds it: how much it faces it because of its craters. */
function reliefAt(at: Point, sea: number): number {
	let relief = 0;
	for (const { at: middle, wide } of CRATERS) {
		if (dot(at, middle) < 0.985) continue;
		// None of them is a perfect circle.
		const far = apart(at, middle) / wide + grain(at[0] * 24, at[1] * 24, wide * 9) * 0.16;
		if (far < 0 || far > 1.5) continue;
		const along: Point = [at[0] - middle[0], at[1] - middle[1], at[2] - middle[2]];
		const slope = (bowl(far + 0.05) - bowl(far - 0.05)) / 0.1;
		const length = Math.hypot(...along) || 1;
		// Lava filled the ones that were there before each sea.
		relief -= ((slope * dot(along, LIGHT)) / length) * (wide > 2 ? 0.065 : 0.08) * (1 - sea * 0.75);
	}
	return relief;
}

function dustAt(at: Point): number {
	let dust = 0;
	for (const { at: middle, wide, far: reach, rays, bright } of SPLASHES) {
		const far = apart(at, middle);
		if (far > reach) continue;
		const turn = Math.atan2(at[1] - middle[1], at[0] - middle[0]);
		const [x, y] = [Math.cos(turn) * rays * 0.34, Math.sin(turn) * rays * 0.34];
		const ray = smooth(-0.1, 0.75, grain(x + reach, y, 3) * 0.8 + rough(at, 12, 4, reach) * 0.9);
		const near = Math.exp(-far / (wide * 1.5));
		const spread = ray * (1 - far / reach) ** 1.3 * smooth(0, wide * 1.6, far) * 0.72;
		dust += bright * (near + spread);
	}
	return dust;
}

/** What is at a place of the disc, which goes from -1 to 1: its light, and how solid it is. */
function look(x: number, y: number): [light: number, solid: number] {
	const far = Math.hypot(x, y);
	if (far >= 1) return [0.5, 0];
	const at: Point = [x, y, Math.sqrt(1 - far * far)];
	const sea = seaAt(at);
	const land = 0.84 + rough(at, 7, 5, 9) * 0.2 + rough(at, 30, 3, 4) * 0.16;
	const lava = 0.42 + rough(at, 3.4, 5, 21) * 0.34;
	const ground = land + (lava - land) * sea + dustAt(at) * (0.45 + sea * 0.5) + reliefAt(at, sea);
	// Round, but not as a ball: the dust of the moon sends the light back from almost any side.
	const round = 0.58 + 0.42 * smooth(0, 0.62, at[2]);
	return [Math.min(1, Math.max(0, ground * round)), smooth(1, 0.975, far)];
}

const pixels = Buffer.alloc(SIDE * SIDE * 4);
const middle = SIDE / 2;
for (let row = 0; row < SIDE; row++)
	for (let column = 0; column < SIDE; column++) {
		let [light, solid] = [0, 0];
		for (let i = 0; i < FINE ** 2; i++) {
			const x = (column + ((i % FINE) + 0.5) / FINE - middle) / (middle - 1);
			const y = (middle - row - (Math.floor(i / FINE) + 0.5) / FINE) / (middle - 1);
			const [here, there] = look(x, y);
			light += here * there;
			solid += there;
		}
		const at = (row * SIDE + column) * 4;
		pixels.fill(Math.round(solid > 0 ? (light / solid) * 255 : 128), at, at + 3);
		pixels[at + 3] = Math.round((solid / FINE ** 2) * 255);
	}

const { size } = await sharp(pixels, { raw: { width: SIDE, height: SIDE, channels: 4 } })
	.avif({ quality: 52, effort: 6 })
	.toFile(OUT);
console.log(`${OUT} ${SIDE} × ${SIDE}, ${(size / 1024).toFixed(1)} KB`);
