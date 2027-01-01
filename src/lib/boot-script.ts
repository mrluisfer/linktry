import { SUNRISE, SUNSET, THEMES } from './sky.ts';

export const THEME_KEY = 'linktry-theme';
export const MOTION_KEY = 'linktry-motion';
export const SOUND_KEY = 'linktry-sound';
export const VOLUME_KEY = 'linktry-volume';

/** Only while working on the site: same rule as hourAsked(). */
const ASKED =
	process.env.NODE_ENV === 'production'
		? ''
		: `
		var asked = new URLSearchParams(location.search).get('hour');
		if (asked && asked >= 0 && asked < 24) hour = Number(asked);`;

/**
 * Runs in <head> before the first paint, so nobody sees the wrong sky or a loop they asked to stop.
 * It is plain text on purpose: it cannot wait for any other script. Same rules as skyFor() and arcAt().
 */
export const BOOT_SCRIPT = `(function () {
	var root = document.documentElement, saved = {};
	try {
		saved.theme = localStorage.getItem('${THEME_KEY}');
		saved.motion = localStorage.getItem('${MOTION_KEY}');
		saved.sound = localStorage.getItem('${SOUND_KEY}');
		saved.volume = localStorage.getItem('${VOLUME_KEY}');
	} catch (e) {}
	root.dataset.sound = saved.sound === 'off' ? 'off' : 'on';
	root.dataset.volume = /^([0-9]|[1-9][0-9]|100)$/.test(saved.volume) ? saved.volume : '100';
	try {
		var theme = ${JSON.stringify(THEMES)}.indexOf(saved.theme) < 0 ? 'auto' : saved.theme;
		var now = new Date(), hour = now.getHours() + now.getMinutes() / 60;${ASKED}
		var late = hour >= ${SUNSET} || hour < ${SUNRISE};
		root.style.setProperty('--arc', late ? ((hour + ${24 - SUNSET}) % 24) / ${24 - SUNSET + SUNRISE} : (hour - ${SUNRISE}) / ${SUNSET - SUNRISE});
		var dark = theme === 'auto' ? late : theme === 'dark' ||
			(theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
		root.dataset.theme = theme;
		root.dataset.sky = dark ? 'night' : 'day';
		var calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'paused' : 'running';
		root.dataset.motion = saved.motion === 'paused' || saved.motion === 'running' ? saved.motion : calm;
	} catch (e) {}
})();`;
