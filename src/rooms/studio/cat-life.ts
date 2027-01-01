import { film, type Film, type Reel } from '@/motion/film.ts';
import type { SceneContext } from '@/motion/scene.ts';
import { bend, BONE, LAP, pace } from './tail.ts';

/** How awake each mood is, for the tail. */
const TEMPER: Record<string, number> = { asleep: 0, yawn: 0.1, peek: 0.35, glare: 0.9, hiss: 1.2 };
/** How long the wave of his sleep takes to do the same again, in seconds, and in how many steps it is written down. */
const SECONDS = LAP / pace(0) / 60;
const STEPS = 84;
/** Below this, nobody sees what is left of a temper or of a flick. */
const CALM = 0.004;
/** What is left of a flick after each frame. */
const FADES = 0.93;
/** Where the tail begins, in the units of the drawing. */
const ROOT = '36px, 59px';

/** Sleeps, mostly: the tail waves, an ear shakes a fly off, a paw runs in some dream. */
export function catLife(
	cat: HTMLElement,
	{ gsap, reduced, onActive, onFrame }: SceneContext
): () => void {
	if (reduced) return () => {};
	const all = (part: string) => cat.querySelectorAll<SVGElement>(`[data-${part}]`);
	const bones = all('bone');
	const ears = all('ear');
	const [head] = all('head');
	const [paw] = all('paw');
	const pupils = all('pupil');
	const { random } = gsap.utils;

	const pose = (angles: number[]) =>
		angles.map(
			(angle, i) => `translate(${i ? `${BONE}px, 0px` : ROOT}) rotate(${angle.toFixed(2)}deg)`
		);
	const reels = (looks: string[][]) =>
		[...bones].map((bone, i): Reel => [bone, looks.map((all) => ({ transform: all[i]! }))]);
	/** The slow wave of his sleep, round and round. */
	const dream = film(
		reels(Array.from({ length: STEPS + 1 }, (_, i) => pose(bend((i / STEPS) * LAP)))),
		{ seconds: SECONDS, loops: true }
	);

	let phase = 0;
	let temper = 0;
	let flick = 0;
	let nextFlick = 200;
	let nextEar = 140;
	let nextDream = 420;
	const look = { x: 0, y: 0 };
	const gaze = { x: 0, y: 0 };

	/** Around the point that Cat.module.css gives it, from one angle to the next one. */
	const shake = (part: SVGElement, angles: number[], timing: KeyframeAnimationOptions) =>
		part.animate(
			angles.map((angle) => ({ transform: `rotate(${angle}deg)`, easing: 'ease-in-out' })),
			timing
		);
	const twitch = (ear: SVGElement, side: number) =>
		shake(ear, [0, 17 * side, -5 * side, 13 * side, 0], { duration: 420 });

	/** Asleep, the graphics card moves the tail: what it shows, and the wave and the flick that it began with. */
	let shown: { film: Film; phase: number; flick: number } | undefined;
	const catchUp = () => {
		if (!shown) return;
		const frames = shown.film.time * 60;
		phase = shown.phase + frames * pace(0);
		flick = shown.flick * FADES ** frames;
	};
	/** From the wave and the flick of now: first what is left of the flick, and then the dream. */
	const sleepOn = () => {
		const before = shown?.film;
		if (Math.abs(flick) < CALM) {
			shown = { film: dream, phase: 0, flick: 0 };
			dream.play(((phase % LAP) / LAP) * SECONDS);
		} else {
			const steps = Math.ceil(Math.log(CALM / Math.abs(flick)) / Math.log(FADES) / 2);
			const looks = Array.from({ length: steps + 1 }, (_, i) =>
				pose(bend(phase + 2 * i * pace(0), 0, flick * FADES ** (2 * i)))
			);
			const onEnd = () => {
				catchUp();
				sleepOn();
			};
			shown = { film: film(reels(looks), { seconds: steps / 30, onEnd }), phase, flick };
			shown.film.play();
		}
		if (before !== shown.film) before?.stop();
	};
	let active = false;
	const jerk = (strength: number) => {
		// With the motion paused, he does not feel it.
		if (shown && !active) return;
		catchUp();
		flick = strength;
		if (shown) sleepOn();
	};

	const moveTail = (mood: string, dt: number) => {
		if ((nextFlick -= dt) < 0) {
			jerk(random([-1, 1]) * random(0.7, 1.3));
			nextFlick = random(150, 480) / (1 + temper * 3);
		}
		if (mood === 'asleep' && temper < CALM) {
			if (!shown) sleepOn();
			return;
		}
		// Awake, nobody knows what he will do next: he is moved from here, frame by frame.
		catchUp();
		const before = shown?.film;
		shown = undefined;
		temper += (TEMPER[mood]! - temper) * (1 - 0.93 ** dt);
		flick *= FADES ** dt;
		phase += dt * pace(temper);
		const now = pose(bend(phase, temper, flick));
		bones.forEach((bone, i) => (bone.style.transform = now[i]!));
		before?.stop();
	};

	onFrame((dt) => {
		const mood = cat.dataset.mood ?? 'asleep';
		moveTail(mood, dt);

		if (mood !== 'asleep') {
			gaze.x += (look.x - gaze.x) * (1 - 0.8 ** dt);
			gaze.y += (look.y - gaze.y) * (1 - 0.8 ** dt);
			gsap.set(pupils, gaze);
			return;
		}
		if ((nextEar -= dt) < 0) {
			const i = random([0, 1]);
			twitch(ears[i]!, i === 0 ? -1 : 1);
			nextEar = random(160, 520);
		}
		if ((nextDream -= dt) < 0) {
			shake(paw!, [0, 14, -4, 12, -3, 8, 0], { duration: 900, easing: 'ease-in-out' });
			nextDream = random(500, 1100);
		}
	});

	onActive((now) => {
		active = now;
		shown?.film[active ? 'play' : 'pause']();
	});

	/** Whatever his mood, a touch shakes him. */
	const flinch = () => {
		jerk(random([-1.4, 1.4]));
		ears.forEach((ear, i) => twitch(ear, i === 0 ? -1 : 1));
		gsap.fromTo(
			head!,
			{ y: 4, rotation: random(-5, 5) },
			{
				y: 0,
				rotation: 0,
				svgOrigin: '0 14',
				duration: 0.7,
				ease: 'elastic.out(1, 0.4)',
				overwrite: true
			}
		);
	};
	/** Awake, he does not lose sight of whoever did it. */
	const follow = (event: PointerEvent) => {
		if (cat.dataset.mood === 'asleep') return;
		const { left, top, width, height } = head!.getBoundingClientRect();
		const x = event.clientX - left - width / 2;
		const y = event.clientY - top - height / 2;
		const far = Math.max(40, Math.hypot(x, y));
		look.x = (x / far) * 2.4;
		look.y = (y / far) * 1.6;
	};
	cat.addEventListener('click', flinch);
	window.addEventListener('pointermove', follow, { passive: true });

	return () => {
		cat.removeEventListener('click', flinch);
		window.removeEventListener('pointermove', follow);
		shown?.film.stop();
		for (const bone of bones) bone.style.transform = '';
	};
}
