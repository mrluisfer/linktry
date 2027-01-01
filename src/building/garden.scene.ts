import { seeded } from '@/lib/random.ts';
import type { Scene } from '@/motion/scene.ts';
import { LAWN, paintGarden, STEM, type Stamp } from './garden-paint.ts';
import { along, createGarden, LEAF, stem, type Flower, type Point } from './garden.ts';
import { windTime } from './wind-clock.ts';
import { wind } from './wind.ts';

/** How much of the garden is lawn: the panel floats over it. The same number is in Garden.module.css. */
const SOIL = 64;
/** More pixels than this cost twice as much and look the same. */
const SHARPEST = 2;
const TUFT_EVERY = 17;
/** A tap does not travel, but it shakes a flower as if it had. */
const TAP = 70;

/** Sunflowers in the wind, which lose petals when a hand goes by. */
const garden: Scene = (root, { onFrame }) => {
	const canvas = root.querySelector('canvas')!;
	const ctx = canvas.getContext('2d')!;
	const model = createGarden();

	let scale = 0;
	let width = 0;
	let height = 0;
	let stamps: ReturnType<typeof paintGarden>;
	let lawn: HTMLCanvasElement;
	let tufts: { x: number; row: number; kind: number; size: number }[] = [];

	const stamp = (what: Stamp, at: Point, angle: number, sx: number, sy: number, on = ctx) => {
		const cos = Math.cos(angle) * scale;
		const sin = Math.sin(angle) * scale;
		const x = (width / 2 + at.x) * scale;
		const y = (height - SOIL + at.y) * scale;
		on.setTransform(cos * sx, sin * sx, -sin * sy, cos * sy, x, y);
		on.drawImage(what.image, -what.x, -what.y, what.width, what.height);
	};

	/** The grass nobody sees moving, down to the edge of the page: painted once per size. */
	const sow = () => {
		lawn = document.createElement('canvas');
		lawn.width = canvas.width;
		lawn.height = canvas.height;
		const on = lawn.getContext('2d')!;
		const ground = on.createLinearGradient(0, canvas.height - SOIL * scale, 0, canvas.height);
		ground.addColorStop(0, LAWN[0]);
		ground.addColorStop(1, LAWN[1]);
		on.fillStyle = ground;
		on.fillRect(0, canvas.height - SOIL * scale, canvas.width, SOIL * scale);
		const random = seeded(53);
		for (let y = 10; y < SOIL + 30; y += 14)
			for (let x = -width / 2; x < width / 2 + 20; x += 15 + random() * 9) {
				const blades = stamps.grass[random() < 0.5 ? 0 : 1]![Math.floor(random() * 4)]!;
				stamp(blades, { x, y: y + random() * 8 }, (random() - 0.5) * 0.3, 0.8, 0.62, on);
			}

		tufts = [];
		for (const row of [0, 1])
			for (let x = -width / 2; x < width / 2 + 20; x += TUFT_EVERY)
				tufts.push({
					x: x + random() * 10,
					row,
					kind: Math.floor(random() * 4),
					size: (row ? 0.62 : 0.85) + random() * 0.3
				});
	};

	const drawGrass = (row: number) => {
		for (const tuft of tufts) {
			if (tuft.row !== row) continue;
			const blades = stamps.grass[row]![tuft.kind]!;
			const at = { x: tuft.x, y: row ? 12 : 4 };
			stamp(blades, at, wind(tuft.x, model.time) * 0.13, tuft.size, tuft.size);
		}
	};

	const drawFlower = (flower: Flower) => {
		const line = stem(flower);
		const [foot, elbow, head] = line;
		ctx.setTransform(scale, 0, 0, scale, (width / 2) * scale, (height - SOIL) * scale);
		for (const [color, thick, aside] of [
			[STEM.dark, 2.2 + flower.size * 3.2, 0],
			[STEM.light, 1.2, -0.8]
		] as const) {
			ctx.strokeStyle = color;
			ctx.lineWidth = thick;
			ctx.beginPath();
			ctx.moveTo(foot.x + aside, foot.y);
			ctx.quadraticCurveTo(elbow.x + aside, elbow.y, head.x + aside, head.y);
			ctx.stroke();
		}

		const sway = flower.lean / flower.tall;
		for (const { at, side, size, kind } of flower.leaves) {
			const flutter = Math.sin(model.time * 1.6 + flower.x + at * 9) * 0.07;
			const angle = side * (-0.38 + at * 0.2) + sway * 0.9 + flutter;
			const blade = stamps.leaves[kind % stamps.leaves.length]!;
			const grown = size * (0.5 + flower.size * 0.55);
			stamp(blade, along(line, at), angle, side * grown, grown);
		}

		const facing = Math.atan2(head.x - elbow.x, elbow.y - head.y);
		stamp(stamps.heads[flower.color]!, head, flower.turn + facing * 1.3, flower.size, flower.size);
	};

	const draw = () => {
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		drawGrass(0);
		for (const flower of model.flowers) drawFlower(flower);
		drawGrass(1);
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.drawImage(lawn, 0, 0);
		for (const petal of model.petals) {
			const image = petal.color === LEAF ? stamps.looseLeaf : stamps.petals[petal.color]!;
			// Seen on edge as it tumbles, but never so thin that it blinks.
			const thin = Math.max(0.3, Math.abs(Math.cos(petal.flip)));
			const size = 0.65 + petal.size * 0.5;
			ctx.globalAlpha = petal.life;
			stamp(image, petal, petal.turn, size, size * thin);
		}
		ctx.globalAlpha = 1;
	};

	const size = new ResizeObserver(() => {
		const sharp = Math.min(SHARPEST, devicePixelRatio);
		if (canvas.clientWidth === width && canvas.clientHeight === height && sharp === scale) return;
		if (sharp !== scale) stamps = paintGarden(sharp);
		scale = sharp;
		width = canvas.clientWidth;
		height = canvas.clientHeight;
		canvas.width = Math.round(width * scale);
		canvas.height = Math.round(height * scale);
		model.resize(width);
		sow();
		// Also while it rests: a new size wipes the canvas.
		draw();
	});
	size.observe(canvas);

	// The canvas lets every click through, so it listens from the window.
	let last: Point | undefined;
	let hand: Point | undefined;
	let taps = 0;
	const move = ({ clientX, clientY }: PointerEvent) => {
		hand = { x: clientX, y: clientY };
		last ??= hand;
	};
	const tap = ({ clientX, clientY }: PointerEvent) => {
		last = hand = { x: clientX, y: clientY };
		taps = TAP;
	};
	const leave = () => (last = hand = undefined);
	addEventListener('pointermove', move, { passive: true });
	addEventListener('pointerdown', tap, { passive: true });
	addEventListener('pointercancel', leave);
	document.documentElement.addEventListener('pointerleave', leave);

	const feel = () => {
		if (!hand || !last || (hand === last && !taps)) return;
		const box = canvas.getBoundingClientRect();
		const inside = ({ x, y }: Point) => ({
			x: x - box.left - width / 2,
			y: y - box.top - height + SOIL
		});
		if (hand.y > box.top || last.y > box.top)
			model.touch(inside(last), inside(hand), taps || undefined);
		last = hand;
		taps = 0;
	};

	onFrame((dt) => {
		if (!width) return;
		feel();
		model.step(dt, windTime());
		draw();
	});

	return () => {
		size.disconnect();
		removeEventListener('pointermove', move);
		removeEventListener('pointerdown', tap);
		removeEventListener('pointercancel', leave);
		document.documentElement.removeEventListener('pointerleave', leave);
	};
};

export default garden;
