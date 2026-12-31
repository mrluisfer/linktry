import type { Scene } from '@/motion/scene.ts';

/** How long until it is seen, in seconds: the first time and from then on. Never on a beat. */
const FIRST = [45, 150] as const;
const AGAIN = [180, 480] as const;
/** And with the sky on screen for this long, so nobody finds it halfway. */
const LOOKING = [1.5, 5] as const;

const RISE = 2.7;
const POSE = 3;

const between = ([least, most]: readonly [number, number]) =>
	least + Math.random() * (most - least);
const isNight = () => document.documentElement.dataset.sky === 'night';

/**
 * Some nights, a ship goes up behind the city and stops in front of the moon. It never lights up: the page
 * goes dark around it, and the moon shines behind.
 */
const batwing: Scene = (sky, { gsap, reduced, onFrame, onActive }) => {
	// It is a surprise that moves: whoever asked for less motion does not get it.
	if (reduced) return;

	const [moon, halo, ship] = ['moon', 'halo', 'ship'].map((name) =>
		sky.querySelector<HTMLElement>(`[data-${name}]`)
	);
	const moonlight = document.querySelector<HTMLElement>('[data-moonlight]');
	// Nobody who is building the site wants to wait for it: `?batwing` sends it at once.
	const soon = process.env.NODE_ENV !== 'production' && location.search === '?batwing';

	/** The ship is one stiff piece: it climbs, banks and dives whole, as a plane does. */
	const plan = () => {
		const { offsetTop, offsetWidth: span } = ship!.parentElement!;
		const below = sky.clientHeight - offsetTop + span;
		const leave = RISE + POSE;
		const { left, top, width, height } = moon!.getBoundingClientRect();
		moonlight?.style.setProperty('--at-x', `${left + scrollX + width / 2}px`);
		moonlight?.style.setProperty('--at-y', `${top + scrollY + height / 2}px`);
		moonlight?.style.setProperty('--moon', `${width}px`);
		return (
			gsap
				.timeline({ paused: true, defaults: { ease: 'sine.inOut' } })
				// Up it goes, leaning into the turn, and it levels as it arrives.
				.fromTo(ship!, { y: below }, { y: 0, duration: RISE, ease: 'power3.out' }, 0)
				.fromTo(
					ship!,
					{ x: span * -0.45, scale: 1.25, rotation: 16 },
					{ x: 0, scale: 1, rotation: 0, duration: RISE },
					0
				)
				.fromTo(moon!, { scale: 1 }, { scale: 1.6, duration: RISE * 0.8 }, RISE * 0.2)
				// The night falls on the whole page as it comes, before anyone knows why.
				.fromTo(moonlight, { opacity: 0 }, { opacity: 0.72, duration: RISE }, 0)
				// It stands still, a hole in the light: the moon shines, and everything else goes out.
				.to(moonlight, { opacity: 1, duration: 0.9 }, RISE)
				.fromTo(
					halo!,
					{ opacity: 0, scale: 0.8 },
					{ opacity: 1, scale: 1, duration: 0.9 },
					RISE - 0.1
				)
				// It dives, and the lights of the city come back.
				.to(halo!, { opacity: 0, duration: 0.7 }, leave)
				.to(moonlight, { opacity: 0, duration: 1.7 }, leave + 0.2)
				.to(ship!, { y: below, duration: 1.9, ease: 'power2.in' }, leave)
				.to(ship!, { x: span * 0.4, scale: 1.2, rotation: 18, duration: 1.9 }, leave)
				.to(moon!, { scale: 1, duration: 1.7 }, leave + 0.2)
		);
	};

	let flight: ReturnType<typeof plan> | undefined;
	let due = performance.now() + (soon ? 0 : between(FIRST) * 1000);
	let looking = between(LOOKING);
	let seen = 0;
	let last = 0;

	const land = () => {
		flight?.kill();
		flight = undefined;
		// GSAP turns the place of the moon into pixels, and it has to follow the window.
		gsap.set([moon!, ship!, halo!], { clearProps: 'all' });
		sky.removeAttribute('data-flying');
		if (moonlight) moonlight.hidden = true;
		due = performance.now() + between(AGAIN) * 1000;
		looking = between(LOOKING);
	};

	// Paused, or with the sky out of sight, the flight waits. The page does not have to wait in the dark.
	let dawn: gsap.core.Tween | undefined;
	onActive((active) => {
		dawn?.kill();
		if (!active && flight) dawn = gsap.to(moonlight, { opacity: 0, duration: 0.6 });
	});

	// Frames only come with the sky on screen, so off screen the flight waits where it was.
	onFrame((dt) => {
		const now = performance.now();
		seen = now - last > 500 ? 0 : seen + dt / 60;
		last = now;
		if (flight) {
			// The sun comes up, or the visitor turns on the light.
			if (!isNight() || flight.progress() === 1) land();
			else flight.time(flight.time() + dt / 60);
		} else if (now > due && seen > looking && isNight()) {
			sky.setAttribute('data-flying', '');
			if (moonlight) moonlight.hidden = false;
			flight = plan();
		}
	});
	return land;
};

export default batwing;
