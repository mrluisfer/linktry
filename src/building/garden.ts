import { seeded } from '@/lib/random.ts';

/**
 * The garden as numbers: where each flower grows, how the wind and a hand bend it, and how its petals
 * fall. `garden.scene.ts` paints it. The middle of the soil is (0, 0), and up is negative.
 */

export interface Leaf {
	/** How far up the stem, from 0 to 1. */
	at: number;
	side: 1 | -1;
	size: number;
	kind: number;
}

export interface Flower {
	x: number;
	tall: number;
	size: number;
	/** Which of the colors it wears. */
	color: number;
	turn: number;
	/** How far from its root the head hangs when nothing blows. */
	curve: number;
	leaves: Leaf[];
	/** How far the wind or a hand has taken the head, and how fast. */
	lean: number;
	speed: number;
	/** The rubbing it still has to feel before the next petal comes off. */
	petalIn: number;
	leafIn: number;
}

export interface Petal {
	x: number;
	y: number;
	vx: number;
	vy: number;
	turn: number;
	spin: number;
	flip: number;
	tumble: number;
	size: number;
	/** The color of its flower, or `LEAF` for a bit of leaf. */
	color: number;
	/** Where it comes to rest. */
	floor: number;
	/** From 1 to 0, once on the ground. */
	life: number;
}

export type Point = { x: number; y: number };

export const COLORS = 5;
export const LEAF = -1;
/** From the center of a flower of size 1 to the end of its petals. */
export const RADIUS = 40;
export const MOST_PETALS = 90;

const SPRING = 0.02;
const BRAKE = 0.075;
/** What a hand travels over a flower for each petal, and along a stem for each bit of leaf. */
const PER_PETAL = 26;
const PER_LEAF = 80;

const limit = (value: number, most: number) => Math.max(-most, Math.min(most, value));

/** Two breezes and a gust, all of them on their way to the right. It never stands still. */
export function wind(x: number, time: number): number {
	const gust = Math.max(0, Math.sin(time * 0.31 - x * 0.0022));
	return (
		Math.sin(time * 0.9 - x * 0.006) * 0.55 +
		Math.sin(time * 1.9 - x * 0.015) * 0.2 +
		gust * gust * 0.7
	);
}

/** The stem, as the three points of a curve: root, elbow and head. */
export function stem({ x, tall, curve, lean }: Flower): [Point, Point, Point] {
	return [
		{ x, y: 8 },
		{ x: x + (curve + lean) * 0.2, y: -tall * 0.55 },
		{ x: x + curve + lean, y: -tall + (lean * lean) / (tall * 1.6) }
	];
}

export function along([a, b, c]: [Point, Point, Point], t: number): Point {
	const [u, v, w] = [(1 - t) * (1 - t), 2 * (1 - t) * t, t * t];
	return { x: a.x * u + b.x * v + c.x * w, y: a.y * u + b.y * v + c.y * w };
}

function grow(x: number, random: () => number): Flower {
	const tall = 60 + random() * 105;
	const count = 2 + Math.floor(tall / 42);
	const first = random() < 0.5 ? 0 : 1;
	return {
		x,
		tall,
		size: 0.52 + random() * 0.34,
		color: Math.floor(random() * COLORS),
		turn: random() * Math.PI * 2,
		curve: (random() - 0.5) * 24,
		leaves: Array.from({ length: count }, (_, i) => ({
			at: 0.16 + (i / count) * 0.62 + random() * 0.08,
			side: (i + first) % 2 ? 1 : -1,
			size: 0.95 - (i / count) * 0.35 + random() * 0.15,
			kind: i
		})),
		lean: 0,
		speed: 0,
		petalIn: PER_PETAL * random(),
		leafIn: PER_LEAF * random()
	};
}

/** From the middle outwards, so a wider window adds flowers at the sides and moves none. */
export function plant(width: number): Flower[] {
	const flowers: Flower[] = [];
	for (const [side, seed] of [
		[1, 4021],
		[-1, 977]
	] as const) {
		const random = seeded(seed);
		let x = 14 + random() * 14;
		while (x < width / 2 + 20) {
			flowers.push(grow(side * x, random));
			// They keep company: a few together, and then a clearing.
			x += 28 + random() * 40 + (random() < 0.2 ? 62 : 0);
		}
	}
	// The tall ones stand behind.
	return flowers.sort((a, b) => b.tall - a.tall);
}

/** How close a point is to the path between two others: a quick hand skips many pixels per frame. */
function distance(point: Point, from: Point, to: Point): number {
	const [dx, dy] = [to.x - from.x, to.y - from.y];
	const length = dx * dx + dy * dy;
	const along = length ? ((point.x - from.x) * dx + (point.y - from.y) * dy) / length : 0;
	const t = Math.max(0, Math.min(1, along));
	return Math.hypot(point.x - from.x - dx * t, point.y - from.y - dy * t);
}

export function createGarden(random: () => number = Math.random) {
	let flowers: Flower[] = [];
	let petals: Petal[] = [];
	let time = 0;
	let next = 1.5;

	const drop = ({ x, y }: Point, color: number, size: number, push: Point) => {
		if (petals.length >= MOST_PETALS) return;
		petals.push({
			x,
			y,
			vx: limit(push.x * 0.07, 2.4) + (random() - 0.5) * 1.4,
			vy: limit(push.y * 0.05, 1.2) - 0.4 - random(),
			turn: random() * Math.PI * 2,
			spin: (random() - 0.5) * 0.09,
			flip: random() * Math.PI * 2,
			tumble: 0.05 + random() * 0.07,
			size,
			color,
			floor: random() * 26 - 12,
			life: 1
		});
	};

	const dropPetal = (flower: Flower, push: Point) => {
		const head = stem(flower)[2];
		const angle = random() * Math.PI * 2;
		const far = RADIUS * flower.size * 0.7;
		const from = { x: head.x + Math.cos(angle) * far, y: head.y + Math.sin(angle) * far };
		drop(from, flower.color, flower.size, push);
	};

	return {
		get flowers() {
			return flowers;
		},
		get petals() {
			return petals;
		},
		get time() {
			return time;
		},
		resize(width: number) {
			flowers = plant(width);
		},

		/** A hand goes from one point to another. `rub` is what it insists: a tap does not travel. */
		touch(from: Point, to: Point, rub = Math.hypot(to.x - from.x, to.y - from.y)) {
			const push = { x: to.x - from.x, y: to.y - from.y };
			for (const flower of flowers) {
				const line = stem(flower);
				if (distance(line[2], from, to) < RADIUS * flower.size + 6) {
					flower.speed += limit(push.x, 40) * 0.07;
					flower.petalIn -= Math.min(rub, PER_PETAL * 3);
					for (; flower.petalIn <= 0; flower.petalIn += PER_PETAL) dropPetal(flower, push);
				} else {
					const middle = along(line, 0.45);
					if (distance(middle, from, to) > flower.tall * 0.3) continue;
					flower.speed += limit(push.x, 40) * 0.025;
					flower.leafIn -= Math.min(rub, PER_LEAF);
					if (flower.leafIn > 0) continue;
					flower.leafIn += PER_LEAF;
					drop(middle, LEAF, flower.size, push);
				}
			}
		},

		/** `dt` counts frames of 1/60 s. */
		step(dt: number) {
			time += dt / 60;
			for (const flower of flowers) {
				const goal = wind(flower.x, time) * flower.tall * 0.085;
				flower.speed += ((goal - flower.lean) * SPRING - flower.speed * BRAKE) * dt;
				flower.lean = limit(flower.lean + flower.speed * dt, flower.tall * 0.55);
			}

			// Now and then one comes off on its own.
			next -= dt / 60;
			if (next <= 0 && flowers.length > 0) {
				next = 2 + random() * 3;
				dropPetal(flowers[Math.floor(random() * flowers.length)]!, { x: 0, y: 0 });
			}

			for (const petal of petals) {
				if (petal.y >= petal.floor) {
					petal.life -= dt / 110;
					continue;
				}
				petal.vx += (wind(petal.x, time) * 0.9 - petal.vx) * 0.03 * dt;
				petal.vy += (0.8 - petal.vy) * 0.035 * dt;
				petal.flip += petal.tumble * dt;
				petal.turn += petal.spin * dt;
				petal.x += (petal.vx + Math.sin(petal.flip) * 0.55) * dt;
				petal.y += petal.vy * dt;
			}
			petals = petals.filter((petal) => petal.life > 0);
		}
	};
}
