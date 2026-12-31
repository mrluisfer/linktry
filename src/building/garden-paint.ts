import { seeded } from '@/lib/random.ts';
import { COLORS, RADIUS } from './garden.ts';

/**
 * The paint box of the garden. Each thing is painted once, stroke by stroke, on a small canvas of its
 * own; from then on every frame only stamps it.
 */

export interface Stamp {
	image: HTMLCanvasElement;
	width: number;
	height: number;
	/** The point it hangs and turns from. */
	x: number;
	y: number;
}

/** From the darkest to the lightest. */
type Tones = readonly [string, string, string, string];
type Random = () => number;

const FLOWERS: Tones[] = [
	['#a84f0a', '#d9820f', '#f8a91f', '#ffd45c'],
	['#8a2f0c', '#c4530f', '#f07f22', '#ffb056'],
	['#6e1a0d', '#a52c12', '#da481d', '#f77c42'],
	['#b8720f', '#e6a427', '#ffd24c', '#fff2ad'],
	['#9c430a', '#cf6d0e', '#f7951d', '#ffc748']
];
const LEAVES: Tones = ['#0f4438', '#17604a', '#23835d', '#6cc495'];
const GRASS: Tones[] = [
	['#0c352f', '#124a3f', '#1a6450', '#2f8a68'],
	['#0f4438', '#17604a', '#23805c', '#4fae80']
];
export const STEM = { dark: '#17604a', light: '#4da377' };
export const LAWN = ['#17604a', '#0c352f'] as const;

function paint(
	[width, height]: [number, number],
	[x, y]: [number, number],
	scale: number,
	draw: (ctx: CanvasRenderingContext2D) => void
): Stamp {
	const image = document.createElement('canvas');
	image.width = Math.ceil(width * scale);
	image.height = Math.ceil(height * scale);
	const ctx = image.getContext('2d')!;
	ctx.scale(scale, scale);
	ctx.translate(x, y);
	ctx.lineCap = 'round';
	draw(ctx);
	return { image, width, height, x, y };
}

/** A pointed oval that goes from (0, 0) to the right: a petal or a leaf, with the hairs of the brush. */
function oval(
	ctx: CanvasRenderingContext2D,
	length: number,
	width: number,
	[edge, dark, body, light]: Tones,
	random: Random,
	hairs: number
) {
	const half = width * 0.67;
	const shape = new Path2D();
	shape.moveTo(0, 0);
	shape.bezierCurveTo(length * 0.22, -half, length * 0.68, -half, length, 0);
	shape.bezierCurveTo(length * 0.68, half, length * 0.22, half, 0, 0);

	const wash = ctx.createLinearGradient(0, 0, length, 0);
	wash.addColorStop(0, dark);
	wash.addColorStop(0.5, body);
	wash.addColorStop(1, light);
	ctx.fillStyle = wash;
	ctx.fill(shape);

	ctx.save();
	ctx.clip(shape);
	for (let i = 0; i < hairs; i++) {
		const y = (random() - 0.5) * width;
		ctx.strokeStyle = random() < 0.55 ? light : dark;
		ctx.globalAlpha = 0.25 + random() * 0.4;
		ctx.lineWidth = 0.5 + random() * 1.1;
		ctx.beginPath();
		ctx.moveTo(length * random() * 0.35, y * 0.4);
		ctx.quadraticCurveTo(length * 0.5, y * 1.1, length * (0.7 + random() * 0.3), y * 0.4);
		ctx.stroke();
	}
	ctx.restore();

	ctx.globalAlpha = 0.55;
	ctx.strokeStyle = edge;
	ctx.lineWidth = 0.7;
	ctx.stroke(shape);
	ctx.globalAlpha = 1;
}

function head(tones: Tones, seed: number, scale: number): Stamp {
	const side = RADIUS * 2 + 6;
	return paint([side, side], [side / 2, side / 2], scale, (ctx) => {
		const random = seeded(seed);
		const [edge, dark, body] = tones;
		const ring = (count: number, reach: number, width: number, colors: Tones) => {
			const start = random();
			for (let i = 0; i < count; i++) {
				ctx.save();
				ctx.rotate(((i + start + (random() - 0.5) * 0.35) / count) * Math.PI * 2);
				ctx.translate(9, 0);
				oval(ctx, (reach - 9) * (0.88 + random() * 0.14), width, colors, random, 7);
				ctx.restore();
			}
		};
		ring(17, RADIUS, 12.5, [edge, edge, dark, body]);
		ring(16, RADIUS * 0.93, 11.5, tones);

		const seeds = RADIUS * 0.4;
		const heart = ctx.createRadialGradient(0, 0, 1, 0, 0, seeds);
		heart.addColorStop(0, '#4a2714');
		heart.addColorStop(0.45, '#26100a');
		heart.addColorStop(0.8, '#3d1b0e');
		heart.addColorStop(1, '#6b3413');
		ctx.fillStyle = heart;
		ctx.beginPath();
		ctx.arc(0, 0, seeds, 0, Math.PI * 2);
		ctx.fill();
		// Seeds sit as they do in a real one: each a golden angle after the last.
		for (let i = 0; i < 170; i++) {
			const far = Math.sqrt(i / 170);
			const angle = i * 2.39996;
			ctx.fillStyle = far > 0.78 ? (random() < 0.4 ? body : '#a3601f') : '#7d4620';
			ctx.globalAlpha = 0.35 + random() * 0.5;
			ctx.beginPath();
			ctx.arc(
				Math.cos(angle) * far * seeds,
				Math.sin(angle) * far * seeds,
				0.5 + far * 0.45,
				0,
				Math.PI * 2
			);
			ctx.fill();
		}
	});
}

function leaf(seed: number, scale: number): Stamp {
	return paint([50, 32], [2, 16], scale, (ctx) => {
		const random = seeded(seed);
		oval(ctx, 45, 24, LEAVES, random, 14);
		ctx.strokeStyle = LEAVES[3];
		ctx.globalAlpha = 0.75;
		ctx.lineWidth = 1;
		ctx.beginPath();
		ctx.moveTo(0, 0);
		ctx.quadraticCurveTo(22, -2, 42, 0);
		for (const x of [10, 18, 26]) {
			for (const side of [-1, 1]) {
				ctx.moveTo(x, -1);
				ctx.quadraticCurveTo(x + 5, side * 4, x + 10, side * (9 - x * 0.14));
			}
		}
		ctx.stroke();
	});
}

function tuft(tones: Tones, seed: number, scale: number): Stamp {
	return paint([64, 50], [32, 48], scale, (ctx) => {
		const random = seeded(seed);
		for (let i = 0; i < 13; i++) {
			const x = (random() - 0.5) * 28;
			const lean = x * 0.55 + (random() - 0.5) * 16;
			const tall = 20 + random() * 25;
			const half = 1.8 + random() * 1.8;
			ctx.fillStyle = tones[Math.floor(random() * 3)]!;
			ctx.beginPath();
			ctx.moveTo(x - half, 2);
			ctx.quadraticCurveTo(x - half, -tall * 0.6, x + lean, -tall);
			ctx.quadraticCurveTo(x + half * 1.6, -tall * 0.5, x + half, 2);
			ctx.fill();
			ctx.strokeStyle = tones[3];
			ctx.globalAlpha = 0.5;
			ctx.lineWidth = 0.7;
			ctx.beginPath();
			ctx.moveTo(x, 0);
			ctx.quadraticCurveTo(x, -tall * 0.55, x + lean * 0.95, -tall * 0.95);
			ctx.stroke();
			ctx.globalAlpha = 1;
		}
	});
}

const loose = (tones: Tones, seed: number, scale: number) =>
	paint([20, 12], [10, 6], scale, (ctx) => {
		ctx.translate(-9, 0);
		oval(ctx, 18, 8.5, tones, seeded(seed), 5);
	});

export function paintGarden(scale: number) {
	const several = <T>(count: number, make: (i: number) => T) =>
		Array.from({ length: count }, (_, i) => make(i));
	return {
		heads: several(COLORS, (i) => head(FLOWERS[i]!, 31 + i * 17, scale)),
		petals: several(COLORS, (i) => loose(FLOWERS[i]!, 7 + i, scale)),
		leaves: several(3, (i) => leaf(211 + i * 13, scale)),
		looseLeaf: loose(LEAVES, 5, scale),
		/** Two rows of grass: the one behind the flowers and the one in front. */
		grass: GRASS.map((tones, row) => several(4, (i) => tuft(tones, 401 + row * 97 + i * 29, scale)))
	};
}
