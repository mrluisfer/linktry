import type { SceneContext } from '@/motion/scene.ts';
import { bend } from './tail.ts';

/** How awake each mood is, for the tail. */
const TEMPER: Record<string, number> = { asleep: 0, yawn: 0.1, peek: 0.35, glare: 0.9, hiss: 1.2 };

/** Sleeps, mostly: the tail waves, an ear shakes a fly off, a paw runs in some dream. */
export function catLife(cat: HTMLElement, { gsap, reduced, onFrame }: SceneContext): () => void {
	if (reduced) return () => {};
	const all = (part: string) => cat.querySelectorAll<SVGElement>(`[data-${part}]`);
	const bones = all('bone');
	const ears = all('ear');
	const [head] = all('head');
	const [paw] = all('paw');
	const pupils = all('pupil');
	const { random } = gsap.utils;
	const joints = [...bones].map((bone) => bone.getAttribute('transform')!);

	let phase = 0;
	let temper = 0;
	let flick = 0;
	let nextFlick = 200;
	let nextEar = 140;
	let nextDream = 420;
	const look = { x: 0, y: 0 };
	const gaze = { x: 0, y: 0 };

	const twitch = (ear: SVGElement, side: number) =>
		gsap.fromTo(
			ear,
			{ rotation: 0 },
			{
				keyframes: { rotation: [0, 17 * side, -5 * side, 13 * side, 0] },
				svgOrigin: '9 -10',
				duration: 0.42,
				ease: 'none',
				overwrite: true
			}
		);

	onFrame((dt) => {
		const mood = cat.dataset.mood ?? 'asleep';
		temper += (TEMPER[mood]! - temper) * (1 - 0.93 ** dt);
		phase += dt * (0.03 + temper * 0.115);
		flick *= 0.93 ** dt;
		if ((nextFlick -= dt) < 0) {
			flick = random([-1, 1]) * random(0.7, 1.3);
			nextFlick = random(150, 480) / (1 + temper * 3);
		}
		const angles = bend(phase, temper, flick);
		bones.forEach((bone, i) => {
			const place = joints[i]!.slice(0, joints[i]!.indexOf('rotate'));
			bone.setAttribute('transform', `${place}rotate(${angles[i]!.toFixed(2)})`);
		});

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
			gsap.fromTo(
				paw!,
				{ rotation: 0 },
				{
					keyframes: { rotation: [0, 14, -4, 12, -3, 8, 0] },
					svgOrigin: '103 60',
					duration: 0.9,
					ease: 'sine.inOut'
				}
			);
			nextDream = random(500, 1100);
		}
	});

	/** Whatever his mood, a touch shakes him. */
	const flinch = () => {
		flick = random([-1.4, 1.4]);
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
		bones.forEach((bone, i) => bone.setAttribute('transform', joints[i]!));
	};
}
