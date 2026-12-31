import { buzz } from '@/lib/haptics.ts';
import type { Scene } from '@/motion/scene.ts';
import { NEONS } from './neons.ts';

/** Touch a letter and its tube cuts out, then catches again with another gas. */
const sign: Scene = (root, { gsap, reduced }) => {
	const onClick = ({ target }: MouseEvent) => {
		const letter = target instanceof Element && target.closest<HTMLElement>('[data-letter]');
		if (!letter) return;
		buzz(8);
		const color = getComputedStyle(letter).getPropertyValue('--tube').trim();
		const now = NEONS.findIndex((neon) => neon === color);
		letter.style.setProperty('--tube', NEONS[(now + 1) % NEONS.length]!);
		if (reduced) return;
		gsap.fromTo(
			letter.querySelector('[data-lit]'),
			{ opacity: 0 },
			{
				keyframes: { opacity: [0, 0.8, 0, 0, 0.5, 0, 1, 0.3, 1] },
				duration: 0.9,
				ease: 'none',
				overwrite: true
			}
		);
	};
	root.addEventListener('click', onClick);
	return () => root.removeEventListener('click', onClick);
};

export default sign;
