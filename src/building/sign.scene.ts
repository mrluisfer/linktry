import { buzz } from '@/lib/haptics.ts';
import type { Scene } from '@/motion/scene.ts';

/** Touch a letter of the sign and it jumps. */
const sign: Scene = (root, { gsap, reduced }) => {
	const onClick = ({ target }: MouseEvent) => {
		const letter = target instanceof Element && target.closest('[data-letter]');
		if (!letter) return;
		buzz(8);
		if (reduced) {
			gsap.fromTo(letter, { opacity: 0.5 }, { opacity: 1, duration: 0.2, ease: 'none' });
			return;
		}
		gsap
			.timeline({ defaults: { overwrite: 'auto' } })
			.to(letter, { y: -46, rotation: '+=360', duration: 0.42, ease: 'power2.out' })
			.to(letter, { y: 0, duration: 0.6, ease: 'bounce.out' });
	};
	root.addEventListener('click', onClick);
	return () => root.removeEventListener('click', onClick);
};

export default sign;
