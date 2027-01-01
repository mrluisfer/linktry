import { isMotionRunning, onMotionChange } from '@/motion/preferences.ts';

let passed = 0;
let since: number | undefined;

const look = () => {
	const now = performance.now();
	if (since !== undefined) passed += now - since;
	since = !document.hidden && isMotionRunning() ? now : undefined;
};
look();
document.addEventListener('visibilitychange', look);
onMotionChange(look);

/**
 * What time it is for the wind, in seconds. All that it moves asks here, so a gust gets to the sunflowers and to the
 * lanterns over them at once. It stops with the motion of the page, and goes on from there.
 */
export const windTime = () =>
	(passed + (since === undefined ? 0 : performance.now() - since)) / 1000;
