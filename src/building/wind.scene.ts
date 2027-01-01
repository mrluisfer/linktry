import type { Scene } from '@/motion/scene.ts';
import { windTime } from './wind-clock.ts';
import { lap, LAP, RATE, wake, WAKE } from './wind.ts';

/**
 * The wind on the roof and at the exit: each `data-joint` says how far it takes that piece, a branch or a lantern, and
 * how soon it comes back. The graphics card moves them, from a lap of wind written down before it starts: moving so
 * many blossoms from here on every frame is slow.
 */
const blowing: Scene = (root, { reduced, onActive }) => {
	if (reduced) return;

	const middle = document.documentElement.clientWidth / 2;
	const places = [...root.querySelectorAll<HTMLElement>('[data-joint]')].map((joint) => {
		// The gust gets to the left ones first.
		return { joint, x: joint.getBoundingClientRect().left - middle };
	});
	const pieces = places.map(({ joint, x }, i) => {
		const [reach = 0, spring = 0] = joint.dataset.joint!.split(' ').map(Number);
		const round = lap(reach, spring, x);
		const blow = (angles: number[], timing?: KeyframeAnimationOptions) =>
			joint.animate(
				angles.map((angle) => ({ transform: `rotate(${angle.toFixed(3)}deg)` })),
				{ duration: ((angles.length - 1) / RATE) * 1000, ...timing }
			);
		// Each one a little later than the one before: if all of them changed at once, the page would stumble.
		const waking = WAKE + i / RATE;
		let born = 0;
		let first: Animation | undefined;
		let now: Animation | undefined;

		/** To where the wind has it at this time, also after a while out of sight. */
		const play = () => {
			const time = windTime();
			if (!first) {
				born = time;
				now = first = blow(wake(reach, spring, x, born, waking), { fill: 'forwards' });
				first.onfinish = play;
				return;
			}
			const awake = time - born >= waking;
			if (awake && now === first) {
				// One after the other: with two at once, even if one only waits, Chrome moves both by itself.
				now = blow(round, { iterations: Infinity });
				first.onfinish = null;
				first.cancel();
			}
			now!.currentTime = (awake ? time % LAP : time - born) * 1000;
			now!.play();
		};
		return {
			play,
			pause: () => now?.pause(),
			stop() {
				if (first) first.onfinish = null;
				now?.cancel();
			}
		};
	});

	onActive((active) => {
		for (const piece of pieces) piece[active ? 'play' : 'pause']();
	});
	return () => {
		for (const piece of pieces) piece.stop();
	};
};

export default blowing;
