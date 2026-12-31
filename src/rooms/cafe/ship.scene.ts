import type { Scene } from '@/motion/scene.ts';
import { BOAT_LAYER, lift, outline, SEA } from './waves.ts';

/** Where the boat waits and where it sails to, as shares of the room. */
const HARBOR = 0.66;
const AWAY = 0.3;
/** How hard the wind pulls. The brake is the one that arrives without going past. */
const PULL = 0.0007;
const BRAKE = 2 * Math.sqrt(PULL);
const DEGREES = 180 / Math.PI;

/** The sea rises and falls, and the boat floats on that same water. */
const ship: Scene = (root, { onFrame }) => {
	const layers = [...root.querySelectorAll<HTMLElement>('[data-swell]')].map((foam, i) => ({
		foam,
		deep: foam.querySelector<HTMLElement>('[data-deep]')!,
		swells: SEA[i]!.swells
	}));
	const boat = root.querySelector<SVGElement>('[data-boat]')!;
	const water = SEA[BOAT_LAYER]!.swells;
	const canHover = matchMedia('(hover: hover)');

	let width = root.clientWidth;
	const size = new ResizeObserver(() => (width = root.clientWidth));
	size.observe(root);

	let time = 0;
	let place = HARBOR;
	let speed = 0;
	let rise = 0;
	let lean = 0;

	onFrame((dt) => {
		time += dt / 60;
		for (const { foam, deep, swells } of layers) {
			foam.style.clipPath = outline(swells, width, time);
			deep.style.clipPath = outline(swells, width, time, true);
		}

		// Nobody hovers a phone, so there it sails on its own.
		const alone = 0.48 + 0.18 * Math.cos(time * 0.4);
		const target = canHover.matches ? (root.matches(':hover') ? AWAY : HARBOR) : alone;
		speed += ((target - place) * PULL - speed * BRAKE) * dt;
		place += speed * dt;

		const x = place * width;
		const bow = lift(water, x + 34, time);
		const stern = lift(water, x - 34, time);
		// A hull is heavy: it follows the water a little late.
		rise += ((bow + stern) / 2 - rise) * Math.min(1, 0.16 * dt);
		lean += (-Math.atan2(bow - stern, 68) * DEGREES - lean) * Math.min(1, 0.09 * dt);
		const tilt = lean * 1.1 - speed * 500;
		boat.style.transform = `translate(${(x - HARBOR * width).toFixed(1)}px, ${(-rise).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
	});

	return () => {
		size.disconnect();
		boat.style.transform = '';
	};
};

export default ship;
