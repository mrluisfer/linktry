import { SUNRISE, SUNSET, TIME_ZONE } from './sky.ts';

export const SKY_KEY = 'linktry-sky';
export const MOTION_KEY = 'linktry-motion';

/**
 * Runs in <head> before the first paint, so nobody sees the wrong sky or a loop they asked to
 * stop. It is plain text on purpose: it cannot wait for any other script. Same rule as skyAt().
 */
export const BOOT_SCRIPT = `(function () {
	var root = document.documentElement, saved = {};
	try {
		saved.sky = localStorage.getItem('${SKY_KEY}');
		saved.motion = localStorage.getItem('${MOTION_KEY}');
	} catch (e) {}
	try {
		var hour = +new Intl.DateTimeFormat('en-GB', { timeZone: '${TIME_ZONE}', hour: '2-digit', hourCycle: 'h23' }).format(new Date());
		var sky = hour >= ${SUNSET} || hour < ${SUNRISE} ? 'night' : 'day';
		root.dataset.sky = saved.sky === 'day' || saved.sky === 'night' ? saved.sky : sky;
		var calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'paused' : 'running';
		root.dataset.motion = saved.motion === 'paused' || saved.motion === 'running' ? saved.motion : calm;
	} catch (e) {}
})();`;
