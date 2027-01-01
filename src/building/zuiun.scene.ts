import { isHigh } from '@/lib/sky.ts';
import { readArc } from '@/motion/preferences.ts';
import type { Scene } from '@/motion/scene.ts';
import { LOOK, waitTurn } from './turns.ts';
import { CLOSER, planTrip, RATE, type Moment } from './zuiun-trip.ts';
import { CURLS } from './zuiun.ts';

const WAITS = { first: [50, 160], again: [200, 500] } as const;

/**
 * Now and then, with the sun or the moon high enough to pass in front of it, a cloud crosses the window. The
 * whole trip is known before it starts, so the graphics card does it alone: moved from here on every frame,
 * the browser would sort every layer of the page each time. Only what moves inside of the drawing is painted
 * from here, and it is slow.
 */
const zuiun: Scene = (air, { gsap, reduced, every, onActive }) => {
	// It is a surprise that moves: whoever asked for less motion does not get it.
	if (reduced) return;

	const place = air.querySelector<HTMLElement>('[data-trip]')!;
	const sky = air.parentElement!;
	const moon = sky.querySelector('[data-moon]')!;
	const find = (name: string) => place.querySelector<HTMLElement>(`[data-${name}]`)!;
	const [glow, cloud, lit, dark] = [find('glow'), find('zuiun'), find('lit'), find('dark')];
	/** What moves inside of the one with colors and of the one of paper. */
	const insides = [lit, dark].map((drawing) => ({
		drawing,
		ribbons: drawing.querySelectorAll('[data-ribbon]'),
		curls: drawing.querySelectorAll('[data-curl]'),
		spirals: drawing.querySelectorAll('[data-spiral]')
	}));

	// As with the clouds, out of the window it is out of the page.
	place.remove();
	place.hidden = false;

	const turn = waitTurn('zuiun', WAITS);
	let trip: Moment[] = [];
	let flight: Animation[] = [];
	let width = 0;
	let painted = -1;

	const cancel = () => {
		for (const animation of flight) animation.cancel();
		flight = [];
	};
	/** Goes from the edge, or from a place on the way. */
	const fly = (from = -Infinity) => {
		cancel();
		width = sky.clientWidth;
		// It is in the middle of the disc by a `translate`, which its offset does not count.
		const size = place.offsetWidth;
		trip = planTrip(width, place.offsetLeft, size);
		painted = -1;
		const timing: KeyframeAnimationOptions = {
			duration: (trip.length / RATE) * 1000,
			fill: 'both'
		};
		flight = [
			cloud.animate(
				trip.map(({ x, y, slope, speed }) => {
					const stretch = 1 + (speed - 0.8) * 0.09;
					return {
						transform: `translate(${x}px, ${y}px) rotate(${slope}deg) scale(${stretch}, ${2 - stretch})`
					};
				}),
				timing
			),
			glow.animate(
				trip.map(({ light }) => ({ opacity: light, transform: `scale(${0.6 + 0.4 * light})` })),
				timing
			),
			moon.animate(
				trip.map(({ light }) => ({ transform: `scale(${1 + (CLOSER - 1) * light})` })),
				timing
			),
			dark.animate(
				trip.map(({ shade }) => ({ opacity: shade })),
				timing
			)
		];
		const start = trip.findIndex(({ x }) => x >= from);
		for (const animation of flight) animation.currentTime = (start / RATE) * 1000;
	};
	const land = () => {
		gsap.ticker.remove(follow);
		cancel();
		place.remove();
		turn.leave();
	};

	const paint = (at: number) => {
		if (at === painted) return;
		painted = at;
		const { lag, speed, roll, shade } = trip[at]!;
		const time = at / RATE;
		// What does not show is not painted either.
		lit.style.visibility = shade < 1 ? 'visible' : 'hidden';
		dark.style.visibility = shade > 0 ? 'visible' : 'hidden';
		for (const { drawing, ribbons, curls, spirals } of insides) {
			if (drawing.style.visibility === 'hidden') continue;
			ribbons.forEach((ribbon, i) => {
				const swing = lag * 0.9 + Math.sin(time * 2.6 - i * 1.4) * 4;
				const ripple = 1 + Math.sin(time * 3.1 - i * 1.9) * 0.28;
				ribbon.setAttribute(
					'transform',
					`rotate(${swing}) scale(${0.86 + speed * 0.14} ${ripple})`
				);
			});
			// It breathes as a wave that goes from the front to the back.
			curls.forEach((curl, i) => {
				const phase = time * 2.4 + CURLS[i]!.x * 0.035;
				const grown = 1 + Math.cos(phase) * 0.03;
				curl.setAttribute('transform', `translate(0 ${Math.sin(phase) * 5}) scale(${grown})`);
			});
			spirals.forEach((spiral, i) =>
				spiral.setAttribute('transform', `rotate(${Math.sin(time * 1.5 + i * 0.9) * 7 - roll})`)
			);
		}
	};
	const now = () =>
		Math.min(trip.length - 1, Math.floor((Number(flight[0]!.currentTime) / 1000) * RATE));

	const follow = () => {
		if (flight[0]!.playState === 'finished') land();
		else paint(now());
	};
	every(LOOK, () => {
		if (flight.length > 0 || !turn.take((LOOK * 60) / 1000, isHigh(readArc()))) return;
		air.append(place);
		fly();
		follow();
		gsap.ticker.add(follow);
	});
	// Nobody waits for it: with the sky out of sight, or paused, it stays where it was.
	onActive((active) => {
		if (flight.length === 0) return;
		for (const animation of flight)
			if (animation.playState !== 'finished') animation[active ? 'play' : 'pause']();
		if (active) gsap.ticker.add(follow);
		else gsap.ticker.remove(follow);
	});

	// The disc hangs from the window, and the trip is measured from the disc.
	const resize = () => {
		if (flight.length === 0 || sky.clientWidth === width) return;
		const paused = flight[0]!.playState === 'paused';
		fly(trip[now()]!.x);
		if (paused) for (const animation of flight) animation.pause();
	};
	addEventListener('resize', resize);
	return () => {
		removeEventListener('resize', resize);
		land();
		// The page gets it back as the server drew it.
		place.hidden = true;
		air.append(place);
	};
};

export default zuiun;
