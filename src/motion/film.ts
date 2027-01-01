/** Something that moves, and how it looks at each moment, all of them equally far apart. */
export type Reel = readonly [thing: HTMLElement | SVGElement, looks: readonly Keyframe[]];

export interface Film {
	/** Where it is, in seconds from its start. */
	readonly time: number;
	/** Goes on from where it was, or from another moment. */
	play(from?: number): void;
	/** Everything stays as it is. */
	pause(): void;
	/** Everything goes back to how it was without the film. */
	stop(): void;
}

/** What its numbers were at some moment, if `notes` has them for each step of the way and `at` counts steps. */
export function between<T extends Record<string, number>>(notes: readonly T[], at: number): T {
	const [from, to] = [notes[Math.floor(at)]!, notes[Math.ceil(at)] ?? notes.at(-1)!];
	const mixed = Object.entries(from).map(([key, was]) => [key, was + (to[key]! - was) * (at % 1)]);
	return Object.fromEntries(mixed) as T;
}

/** What does not move between one moment and the next ones takes two of them, and not all. */
function cut(looks: readonly Keyframe[]): Keyframe[] {
	const last = looks.length - 1;
	const same = (a: Keyframe, b: Keyframe) => Object.keys(a).every((key) => a[key] === b[key]);
	return looks.flatMap((look, i) => {
		const still = i > 0 && i < last && same(look, looks[i - 1]!) && same(look, looks[i + 1]!);
		return still ? [] : { ...look, offset: i / last };
	});
}

/**
 * A motion that is known before it starts, written down so that the graphics card does it alone. Whatever a script
 * moves, the browser sorts every layer of the page again on each frame, and this page has many.
 *
 * It is for `transform`, `opacity` and a `clip-path` that is a `path()`: with any other shape, Chrome moves it on
 * the same thread as the scripts. While it does not play it holds no layer, so a room out of sight costs nothing.
 */
export function film(
	reels: readonly Reel[],
	{ seconds, loops = false, onEnd }: { seconds: number; loops?: boolean; onEnd?: () => void }
): Film {
	let running: Animation[] | undefined;
	let playing = false;
	let at = 0;

	const now = () =>
		playing ? (Number(running![0]!.currentTime) / 1000) % (loops ? seconds : Infinity) : at;
	const stop = () => {
		playing = false;
		for (const one of running ?? []) one.cancel();
	};
	return {
		get time() {
			return now();
		},
		play(from = now()) {
			playing = true;
			if (!running) {
				const timing: KeyframeAnimationOptions = {
					duration: seconds * 1000,
					iterations: loops ? Infinity : 1,
					fill: 'both'
				};
				running = reels.map(([thing, looks]) => thing.animate(cut(looks), timing));
				if (onEnd) running[0]!.onfinish = onEnd;
			}
			for (const one of running) {
				one.currentTime = from * 1000;
				one.play();
			}
		},
		pause() {
			if (!playing) return;
			at = now();
			for (const one of running!) one.commitStyles();
			stop();
		},
		stop() {
			at = now();
			stop();
		}
	};
}
