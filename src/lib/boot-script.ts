import { NEONS } from '@/building/neons.ts';
import { SUNRISE, SUNSET, THEMES } from './sky.ts';

export const THEME_KEY = 'linktry-theme';
export const MOTION_KEY = 'linktry-motion';
/** Letters of the sign that get a color of their own. A longer name repeats them. */
export const TUBES = 24;

/**
 * Runs in <head> before the first paint, so nobody sees the wrong sky or a loop they asked to
 * stop, and the sign lights up with other colors on every visit, never the same one twice in a row.
 * It is plain text on purpose: it cannot wait for any other script. Same rule as skyFor().
 */
export const BOOT_SCRIPT = `(function () {
	var root = document.documentElement, saved = {};
	try {
		saved.theme = localStorage.getItem('${THEME_KEY}');
		saved.motion = localStorage.getItem('${MOTION_KEY}');
	} catch (e) {}
	try {
		var theme = ${JSON.stringify(THEMES)}.indexOf(saved.theme) < 0 ? 'auto' : saved.theme;
		var hour = new Date().getHours();
		var dark = theme === 'auto' ? hour >= ${SUNSET} || hour < ${SUNRISE} : theme === 'dark' ||
			(theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
		root.dataset.theme = theme;
		root.dataset.sky = dark ? 'night' : 'day';
		var calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'paused' : 'running';
		root.dataset.motion = saved.motion === 'paused' || saved.motion === 'running' ? saved.motion : calm;
	} catch (e) {}
	var neons = ${JSON.stringify(NEONS)}, last = Math.floor(Math.random() * neons.length);
	for (var i = 0; i < ${TUBES}; i++) {
		last = (last + 1 + Math.floor(Math.random() * (neons.length - 1))) % neons.length;
		root.style.setProperty('--tube-' + i, neons[last]);
	}
})();`;
