import { isMotionRunning } from '@/motion/preferences.ts';
import type { Scene } from '@/motion/scene.ts';

/**
 * The map brings the wagon you ask for, and the board and the map follow whichever wagon is in the
 * middle, also when a finger moves the train. Its arrival is in Train.module.css: a train that waited
 * for this file would already be in sight, and would have to go away to come back.
 */
const station: Scene = (root, { reduced }) => {
	const track = root.querySelector<HTMLElement>('[data-train]')!;
	const wagons = [...track.querySelectorAll<HTMLAnchorElement>('a')];
	const stops = wagons.map((wagon) => root.querySelector(`[data-stop-of="${wagon.id}"]`)!);
	const lines = [...root.querySelector('[data-led]')!.children];
	const listening = new AbortController();
	const { signal } = listening;
	let at = 0;

	const read = (part: string) => wagons[at]!.querySelector(`[data-${part}]`)!.textContent;
	const announce = () => {
		const news = track.hasAttribute('data-arriving')
			? ['Now arriving', read('name'), 'Stand behind the line']
			: ['Now boarding', read('name'), read('handle')];
		lines.forEach((line, i) => (line.textContent = news[i]!));
	};
	const leave = () => {
		wagons[at]!.removeAttribute('data-at');
		stops[at]!.removeAttribute('aria-current');
	};

	// A line down the middle of the platform: the wagon that touches it is the one that is here.
	const middle = new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries) {
				if (!isIntersecting) continue;
				leave();
				at = wagons.indexOf(target as HTMLAnchorElement);
				wagons[at]!.dataset.at = '';
				stops[at]!.setAttribute('aria-current', 'true');
				announce();
			}
		},
		{ root: track, rootMargin: '0px -50%' }
	);
	for (const wagon of wagons) middle.observe(wagon);

	const stopNow = () => {
		for (const arrival of track.getAnimations()) arrival.finish();
	};
	const onArrival = () => {
		// It does not leave with what has the focus on board. Without anyone, it is another train.
		if (track.contains(document.activeElement)) return stopNow();
		track.scrollTo({ left: 0, behavior: 'instant' });
		track.dataset.arriving = '';
		announce();
	};
	const onStopped = () => {
		track.removeAttribute('data-arriving');
		announce();
	};
	// The doors of the wagons move too, but those are transitions.
	track.addEventListener('animationstart', onArrival, { signal });
	track.addEventListener('animationend', onStopped, { signal });
	track.addEventListener('animationcancel', onStopped, { signal });
	if (track.getAnimations().some(({ playState }) => playState === 'running')) onArrival();

	const onClick = (event: MouseEvent) => {
		const stop = (event.target as Element).closest('[data-stop-of]');
		if (!stop || event.ctrlKey || event.metaKey || event.shiftKey) return;
		event.preventDefault();
		stopNow();
		const wagon = wagons[stops.indexOf(stop)]!;
		wagon.focus({ preventScroll: true });
		wagon.scrollIntoView({
			behavior: reduced || !isMotionRunning() ? 'instant' : 'smooth',
			block: 'nearest',
			inline: 'center'
		});
	};
	root.addEventListener('click', onClick, { signal });

	return () => {
		listening.abort();
		middle.disconnect();
		leave();
		track.removeAttribute('data-arriving');
	};
};

export default station;
