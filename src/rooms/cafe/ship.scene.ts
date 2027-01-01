import { between, film, type Film, type Reel } from '@/motion/film.ts';
import type { Scene } from '@/motion/scene.ts';
import { BOAT_LAYER, LAP, lift, outline, SEA } from './waves.ts';

/** Where the boat waits and where it sails to, as shares of the room. */
const HARBOR = 0.66;
const AWAY = 0.3;
/** How hard the wind pulls. The brake is the one that arrives without going past. */
const PULL = 0.0007;
const BRAKE = 2 * Math.sqrt(PULL);
const DEGREES = 180 / Math.PI;
/** On its own it goes and comes back twice in a lap of the sea. */
const TRIP = (Math.PI * 2 * 2) / LAP;

/** How many times a second the sea and the boat are written down. FRAMES has to be a multiple of it. */
const RATE = 10;
const MOMENTS = Array.from({ length: LAP * RATE + 1 }, (_, i) => i / RATE);
/** The sea is written a little wider than the room, so that most windows that grow do not need another one. */
const SPARE = 160;
/** Frames in a second. */
const FRAMES = 60;
/** How long the boat takes to forget how it began, in seconds. */
const WAKE = 10;

const WATER = SEA[BOAT_LAYER]!.swells;
const MOORED = { place: HARBOR, speed: 0, rise: 0, lean: 0 };
type Boat = typeof MOORED;

/** One more frame of the boat: the wind takes it to `target`, and it floats on the water of that `time`. */
function sail(boat: Boat, target: number, width: number, time: number, dt: number): Boat {
	const speed = boat.speed + ((target - boat.place) * PULL - boat.speed * BRAKE) * dt;
	const place = boat.place + speed * dt;
	const bow = lift(WATER, place * width + 34, time);
	const stern = lift(WATER, place * width - 34, time);
	// A hull is heavy: it follows the water a little late.
	const rise = boat.rise + ((bow + stern) / 2 - boat.rise) * Math.min(1, 0.16 * dt);
	const tilt = -Math.atan2(bow - stern, 68) * DEGREES;
	return { place, speed, rise, lean: boat.lean + (tilt - boat.lean) * Math.min(1, 0.09 * dt) };
}

const look = ({ place, speed, rise, lean }: Boat, width: number) =>
	`translate(${((place - HARBOR) * width).toFixed(1)}px, ${(-rise).toFixed(1)}px) rotate(${(lean * 1.1 - speed * 500).toFixed(2)}deg)`;

/**
 * The sea rises and falls, and the boat floats on that same water. What they do by themselves is written down for a
 * whole lap of the sea, and the graphics card moves them. Only a mouse takes the boat off its course: then it is
 * moved from here, until it is back on it.
 */
const ship: Scene = (root, { gsap, onActive }) => {
	const layers = [...root.querySelectorAll<HTMLElement>('[data-swell]')];
	const boat = root.querySelector<SVGElement>('[data-boat]')!;
	const canHover = matchMedia('(hover: hover)');

	let active = false;
	let gone = false;

	/* ---------- the sea ---------- */

	let sea: Film | undefined;
	let wide = 0;

	/** Layer by layer, with a rest after each one: whoever scrolls meanwhile does not notice. */
	const writeSea = async () => {
		const width = (wide = root.clientWidth + SPARE);
		const reels: Reel[] = [];
		for (const [i, foam] of layers.entries()) {
			const shape = (deep: boolean) =>
				MOMENTS.map((time) => ({ clipPath: outline(SEA[i]!.swells, width, time, deep) }));
			reels.push(
				[foam, shape(false)],
				[foam.querySelector<HTMLElement>('[data-deep]')!, shape(true)]
			);
			await new Promise((next) => setTimeout(next));
			if (gone || wide !== width) return;
		}
		const before = sea;
		const time = before?.time ?? 0;
		sea = film(reels, { seconds: LAP, loops: true });
		if (active) {
			sea.play(time);
			if (!before) setSail();
		}
		before?.stop();
	};

	/* ---------- the boat ---------- */

	let width = 0;
	/** What it does by itself, in each moment of the lap. */
	let course: Boat[] = [];
	let voyage: Film | undefined;
	/** Where it is, while it is moved from here. It begins so: it is still, and the sea starts to move. */
	let steered: Boat | undefined = MOORED;

	/** Nobody hovers a phone, so there it sails on its own. */
	const goal = (time: number) => (canHover.matches ? HARBOR : 0.48 + 0.18 * Math.cos(time * TRIP));

	const writeVoyage = () => {
		let one = MOORED;
		course = [];
		for (let step = -WAKE * FRAMES; step <= LAP * FRAMES; step++) {
			const time = step / FRAMES;
			one = sail(one, goal(time), width, time, 1);
			if (step >= 0 && step % (FRAMES / RATE) === 0) course.push(one);
		}
		voyage?.stop();
		voyage = film([[boat, course.map((one) => ({ transform: look(one, width) }))]], {
			seconds: LAP,
			loops: true
		});
	};
	/** Where its course has it at this time. */
	const onCourse = (time: number): Boat => between(course, time * RATE);

	const steer = (_time: number, delta: number) => {
		const { time } = sea!;
		const away = canHover.matches && root.matches(':hover');
		const dt = Math.min((delta * FRAMES) / 1000, 3);
		steered = sail(steered!, away ? AWAY : goal(time), width, time, dt);
		const usual = onCourse(time);
		const isBack =
			Math.abs(usual.place - steered.place) * width < 0.3 &&
			Math.abs(usual.rise - steered.rise) < 0.3 &&
			Math.abs(usual.lean - steered.lean) < 0.15;
		if (!isBack || away) {
			boat.style.transform = look(steered, width);
			return;
		}
		steered = undefined;
		gsap.ticker.remove(steer);
		voyage!.play(time);
	};
	const setSail = () => {
		if (steered) gsap.ticker.add(steer);
		else voyage!.play(sea!.time);
	};
	/** A mouse comes in: from here on it is moved from where it was. */
	const call = () => {
		if (!active || !sea || steered || !canHover.matches) return;
		steered = onCourse(sea.time);
		voyage!.stop();
		gsap.ticker.add(steer);
	};
	root.addEventListener('pointerenter', call);

	/* ---------- both ---------- */

	const measure = () => {
		if (root.clientWidth === width) return;
		width = root.clientWidth;
		writeVoyage();
		if (sea && !steered) {
			boat.style.transform = look(onCourse(sea.time), width);
			if (active) voyage!.play(sea.time);
		}
		if (width > wide) void writeSea();
	};
	const size = new ResizeObserver(measure);
	size.observe(root);
	measure();

	onActive((now) => {
		active = now;
		if (!sea) return;
		if (active) {
			sea.play();
			setSail();
			return;
		}
		gsap.ticker.remove(steer);
		if (!steered) voyage!.pause();
		sea.pause();
	});

	return () => {
		gone = true;
		size.disconnect();
		root.removeEventListener('pointerenter', call);
		gsap.ticker.remove(steer);
		sea?.stop();
		voyage?.stop();
		boat.style.transform = '';
	};
};

export default ship;
