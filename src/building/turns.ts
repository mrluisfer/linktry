type Range = readonly [least: number, most: number];

/** With the sky on screen for this long, in seconds, so nobody finds a surprise halfway. */
const LOOKING: Range = [1.5, 5];
/** Between one visitor and the next the sky stays empty for this long, in seconds. */
const REST = 12;

const between = ([least, most]: Range) => least + Math.random() * (most - least);

let flying: string | undefined;
let restedAt = 0;

/**
 * The sky has room for one surprise at a time. Whoever flies has the turn, and the others wait for it to
 * come back: two of them never meet, whatever their own clocks say.
 *
 * `first` and `again` are how long until it is seen, in seconds: the first time and from then on.
 */
export function waitTurn(name: string, { first, again }: { first: Range; again: Range }) {
	// Nobody who is building the site wants to wait for it: `/?name` sends it at once.
	const soon =
		process.env.NODE_ENV !== 'production' && new URLSearchParams(location.search).has(name);
	let due = performance.now() + (soon ? 0 : between(first) * 1000);
	let looking = between(LOOKING);
	let seen = 0;
	let last = 0;

	return {
		/** Asks on every frame with the sky on screen. A yes takes the turn: it has to fly, and then leave. */
		take(dt: number, ready = true): boolean {
			const now = performance.now();
			seen = now - last > 500 ? 0 : seen + dt / 60;
			last = now;
			if (!ready || flying || now < due || now < restedAt || seen < looking) return false;
			flying = name;
			return true;
		},
		leave() {
			if (flying !== name) return;
			flying = undefined;
			const now = performance.now();
			restedAt = now + REST * 1000;
			due = now + between(again) * 1000;
			looking = between(LOOKING);
		}
	};
}
