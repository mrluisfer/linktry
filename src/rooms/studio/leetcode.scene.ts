import type { Scene } from '@/motion/scene.ts';
import { BARS } from './bars.ts';

const SORTED = BARS.toSorted((a, b) => a - b);

/** Shuffles the bars and sorts them again, forever. */
const leetcode: Scene = (root, { gsap, loop }) => {
	const bars = root.querySelectorAll('[data-bar]');
	const colors = root.querySelectorAll('[data-sorted]');
	let order = BARS;

	gsap.set(bars, { y: 0, yPercent: (i: number) => 100 - BARS[i]! });
	loop(
		gsap
			.timeline({ repeat: -1, repeatRefresh: true })
			.to(bars, {
				yPercent: (i: number) => {
					if (i === 0) order = gsap.utils.shuffle([...BARS]);
					return 100 - order[i]!;
				},
				duration: 0.5,
				ease: 'power2.inOut',
				stagger: 0.03
			})
			.to(
				bars,
				{
					yPercent: (i: number) => 100 - SORTED[i]!,
					duration: 0.45,
					ease: 'back.out(2)',
					stagger: 0.16
				},
				'+=0.4'
			)
			.to(colors, { opacity: 1, duration: 0.3, stagger: 0.16 }, '<')
			.to(colors, { opacity: 0, duration: 0.3 }, '+=1.2')
	);
};

export default leetcode;
