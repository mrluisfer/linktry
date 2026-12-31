/**
 * Draws the clouds of the rooftop: volumes with light crossing them, worked out here so the browser only
 * has to move a small picture. Run `npm run clouds` after changing a shape.
 *
 * Each picture says two things: how solid the cloud is (alpha) and how much light it gets (gray). The
 * colors come later, from the sky, through CSS masks: see src/building/Sky.module.css.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { seeded } from '../src/lib/random.ts';

type Point = [x: number, y: number, z: number];
type Puff = { x: number; y: number; z: number; r: number };
type Mound = { at: number; radius: number; rise: number };

const OUT = 'src/building/clouds';
const STEP = 3;
/** Towards the sun and the moon: up, to the right and a little in front. */
const LIGHT: Point = [0.53, -0.74, 0.41];
const LIGHT_STEPS = 8;
/** The noise pushes a puff out to this far from its center, in radii. */
const REACH = 1.55;

const smooth = (from: number, to: number, value: number) => {
	const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
	return t * t * (3 - 2 * t);
};

/** A box of numbers that can be read between its points. */
function volume([w, h, d]: Point, valueAt: (x: number, y: number, z: number) => number) {
	const cells = new Float32Array(w * h * d);
	for (let z = 0, i = 0; z < d; z++)
		for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) cells[i++] = valueAt(x, y, z);

	return (x: number, y: number, z: number, index: (i: number, side: number) => number) => {
		const [xi, yi, zi] = [Math.floor(x), Math.floor(y), Math.floor(z)];
		const [u, v, t] = [x - xi, y - yi, z - zi];
		const [x0, x1] = [index(xi, w), index(xi + 1, w)];
		const [y0, y1] = [index(yi, h) * w, index(yi + 1, h) * w];
		const [z0, z1] = [index(zi, d) * w * h, index(zi + 1, d) * w * h];
		const near =
			(cells[x0 + y0 + z0]! * (1 - u) + cells[x1 + y0 + z0]! * u) * (1 - v) +
			(cells[x0 + y1 + z0]! * (1 - u) + cells[x1 + y1 + z0]! * u) * v;
		const far =
			(cells[x0 + y0 + z1]! * (1 - u) + cells[x1 + y0 + z1]! * u) * (1 - v) +
			(cells[x0 + y1 + z1]! * (1 - u) + cells[x1 + y1 + z1]! * u) * v;
		return near * (1 - t) + far * t;
	};
}

const wrap = (i: number, side: number) => ((i % side) + side) % side;
const clamp = (i: number, side: number) => Math.min(side - 1, Math.max(0, i));

/** Cellular noise that repeats without a seam: round heads of three sizes, like a cumulus. */
function billows(seed: number) {
	const SIDE = 112;
	const random = seeded(seed);
	const layers = [
		{ cells: 4, weight: 0.58 },
		{ cells: 9, weight: 0.28 },
		{ cells: 19, weight: 0.14 }
	].map(({ cells, weight }) => ({
		cells,
		weight,
		seeds: Float32Array.from({ length: cells ** 3 * 3 }, random)
	}));
	const read = volume([SIDE, SIDE, SIDE], (x, y, z) => {
		let sum = 0;
		for (const { cells, weight, seeds } of layers) {
			const [px, py, pz] = [x, y, z].map((side) => (side / SIDE) * cells) as Point;
			let nearest = 1;
			for (let k = -1; k <= 1; k++)
				for (let j = -1; j <= 1; j++)
					for (let i = -1; i <= 1; i++) {
						const [cx, cy, cz] = [Math.floor(px) + i, Math.floor(py) + j, Math.floor(pz) + k];
						const at = ((wrap(cz, cells) * cells + wrap(cy, cells)) * cells + wrap(cx, cells)) * 3;
						const far =
							(cx + seeds[at]! - px) ** 2 +
							(cy + seeds[at + 1]! - py) ** 2 +
							(cz + seeds[at + 2]! - pz) ** 2;
						if (far < nearest) nearest = far;
					}
			sum += (1 - Math.sqrt(nearest)) * weight;
		}
		return sum;
	});
	// Turned, so the box it repeats in never lines up with the picture.
	return (x: number, y: number, z: number) =>
		read(
			(x * 0.8 + y * 0.36 + z * 0.48) * 0.4,
			(x * -0.6 + y * 0.48 + z * 0.64) * 0.4,
			(y * -0.8 + z * 0.6) * 0.4,
			wrap
		);
}

/** Heaps of smaller and smaller puffs along a flat base. Sizes are parts of the picture. */
function heap(seed: number, width: number, base: number, mounds: Mound[]): Puff[] {
	const random = seeded(seed);
	return mounds.flatMap(({ at, radius, rise }) => {
		const [x, r, top] = [at * width, radius * base, rise * base];
		const core = [
			{ x, y: base - r * 0.5, z: 0, r },
			{ x: x + r * 0.1, y: base - r * 0.5 - top, z: 0, r: r * 0.8 }
		];
		const heads = Array.from({ length: 10 }, () => {
			const angle = Math.PI * (0.04 + 0.92 * random());
			const reach = r * (0.62 + 0.3 * random());
			return {
				x: x + Math.cos(angle) * reach,
				y: base - r * 0.45 - Math.sin(angle) * reach * 0.8 - top * random(),
				z: (random() - 0.3) * r,
				r: r * (0.32 + 0.24 * random())
			};
		});
		return [...core, ...heads];
	});
}

async function draw(name: string, seed: number, width: number, height: number, mounds: Mound[]) {
	const base = height * 0.84;
	const puffs = heap(seed, width, base, mounds);
	const detail = billows(seed);
	const depth = Math.max(...puffs.map(({ z, r }) => Math.abs(z) + r * REACH));

	/** How much cloud there is at a point, counting only the puffs it was given. */
	const density = (near: Puff[], x: number, y: number, z: number) => {
		let body = -1;
		for (const puff of near) {
			const far = Math.hypot(x - puff.x, y - puff.y, z - puff.z) / puff.r;
			if (far < REACH) body = Math.max(body, 1 - far);
		}
		if (body === -1) return 0;
		const swell = detail(x, y, z);
		// The bottom is flat and frays: below it the air is too warm for the drops.
		const floor = 1 - smooth(base - height * 0.05, base + height * 0.09, y + (0.5 - swell) * 60);
		return smooth(0, 0.22, body + (swell - 0.46) * 0.95) * floor;
	};
	const around = (x: number, y: number) =>
		puffs.filter((puff) => Math.hypot(x - puff.x, y - puff.y) < REACH * puff.r);

	// Light only needs a rough idea of the cloud, so it reads it from a smaller copy.
	const CELL = 5;
	const box = [width, height, depth * 2].map((side) => Math.ceil(side / CELL) + 1) as Point;
	const columns = Array.from({ length: box[0] * box[1] }, (_, i) =>
		around((i % box[0]) * CELL, Math.floor(i / box[0]) * CELL)
	);
	const rough = volume(box, (x, y, z) => {
		const near = columns[y * box[0] + x]!;
		return near.length > 0 ? density(near, x * CELL, y * CELL, z * CELL - depth) : 0;
	});
	const shadeAt = (x: number, y: number, z: number) => {
		let above = 0;
		for (let i = 1; i <= LIGHT_STEPS; i++) {
			const reach = 1.6 * i * i + 2;
			const [lx, ly, lz] = [x + LIGHT[0] * reach, y + LIGHT[1] * reach, z + LIGHT[2] * reach];
			above += rough(lx / CELL, ly / CELL, (lz + depth) / CELL, clamp) * (3.2 * i - 1.6);
		}
		return above;
	};

	const pixels = Buffer.alloc(width * height * 4);
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const near = around(x, y);
			if (near.length === 0) continue;
			let through = 1;
			let light = 0;
			for (let z = depth; z > -depth && through > 0.015; z -= STEP) {
				const here = density(near, x, y, z);
				if (here < 0.004) continue;
				const above = shadeAt(x, y, z);
				// What comes straight from the sun and what bounces inside, less and less towards the base.
				const sun = 0.66 * Math.exp(-above * 0.05) + 0.2 * Math.exp(-above * 0.012);
				const sky = 0.2 * (1 - y / base);
				const open = 0.5 + 0.5 * smooth(0, 0.6, 1 - y / base);
				const stopped = 1 - Math.exp(-here * STEP * 0.075);
				light += through * stopped * (sun * open + sky);
				through *= 1 - stopped;
			}
			// Nothing may touch the border of the picture, or a straight cut would show.
			const inset = Math.min(x, width - 1 - x, y, height - 1 - y);
			const at = (y * width + x) * 4;
			const lit = through < 0.998 ? smooth(0.08, 0.84, light / (1 - through)) : 0.5;
			pixels.fill(Math.round(lit * 255), at, at + 3);
			pixels[at + 3] = Math.round((1 - through) * smooth(0, 20, inset) * 255);
		}
	}
	const file = join(OUT, `${name}.avif`);
	const { size } = await sharp(pixels, { raw: { width, height, channels: 4 } })
		.avif({ quality: 50, effort: 6 })
		.toFile(file);
	console.log(`${file} ${width} × ${height}, ${(size / 1024).toFixed(1)} KB`);
}

mkdirSync(OUT, { recursive: true });
const only = process.argv[2];
const clouds: Record<string, () => Promise<void>> = {
	tall: () =>
		draw('tall', 23, 880, 480, [
			{ at: 0.19, radius: 0.18, rise: 0 },
			{ at: 0.35, radius: 0.28, rise: 0.12 },
			{ at: 0.54, radius: 0.33, rise: 0.3 },
			{ at: 0.7, radius: 0.24, rise: 0.08 },
			{ at: 0.83, radius: 0.15, rise: 0 }
		]),
	wide: () =>
		draw('wide', 29, 960, 340, [
			{ at: 0.12, radius: 0.2, rise: 0 },
			{ at: 0.24, radius: 0.32, rise: 0.04 },
			{ at: 0.36, radius: 0.3, rise: 0 },
			{ at: 0.47, radius: 0.32, rise: 0 },
			{ at: 0.6, radius: 0.4, rise: 0.16 },
			{ at: 0.74, radius: 0.32, rise: 0 },
			{ at: 0.86, radius: 0.22, rise: 0 }
		]),
	small: () =>
		draw('small', 41, 560, 280, [
			{ at: 0.24, radius: 0.2, rise: 0 },
			{ at: 0.46, radius: 0.35, rise: 0.12 },
			{ at: 0.7, radius: 0.23, rise: 0 }
		])
};
for (const [name, render] of Object.entries(clouds)) if (!only || only === name) await render();
