import type { Scene } from '@/motion/scene.ts';

/** The can drops into the tray and the whole machine rattles. */
const vending: Scene = (root, { gsap, reduced }) => {
	const machine = root.querySelector('[data-machine]');
	const onCan = () => {
		if (reduced) return;
		gsap.killTweensOf(machine);
		gsap.fromTo(
			root.querySelector('[data-can]'),
			{ y: -100, rotation: 0 },
			{ y: 6, rotation: gsap.utils.random([-84, 84]), duration: 0.62, ease: 'bounce.out' }
		);
		gsap.fromTo(
			machine,
			{ x: 0 },
			{ x: 4, duration: 0.05, repeat: 5, yoyo: true, delay: 0.18, ease: 'none' }
		);
	};
	root.addEventListener('can', onCan);
	return () => root.removeEventListener('can', onCan);
};

export default vending;
